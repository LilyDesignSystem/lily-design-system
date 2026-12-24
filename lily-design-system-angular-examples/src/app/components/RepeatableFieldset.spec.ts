import userEvent from "@testing-library/user-event";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "./dev-warning";
import { RepeatableFieldset } from "./RepeatableFieldset";

@Component({
    standalone: true,
    imports: [RepeatableFieldset],
    template: `<lily-repeatable-fieldset
        legend="Medicines"
        [(items)]="items"
        [newItem]="newItem"
        [itemLegend]="itemLegend"
        addLabel="Add another medicine"
        [removeLabel]="removeLabel"
        [addedLabel]="addedLabel"
        [removedLabel]="removedLabel"
        [min]="min()"
        [max]="max()"
        ><ng-template let-item let-index="index"
            ><span hidden tabindex="0">Hidden</span><label [attr.for]="'medicine-' + index">Name</label><input [id]="'medicine-' + index" [value]="item.name"
        /></ng-template>
    </lily-repeatable-fieldset>`,
})
class Host {
    items = [{ name: "Aspirin" }];
    readonly min = signal(0);
    readonly max = signal<number | undefined>(undefined);
    newItem = () => ({ name: "" });
    itemLegend = (n: number) => `Medicine ${n}`;
    removeLabel = (n: number) => `Remove medicine ${n}`;
    addedLabel = (n: number) => `Medicine ${n} added`;
    removedLabel = (n: number) => `Medicine ${n} removed`;
}

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

function make(items: { name: string }[], min = 0, max?: number) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.items = items;
    fixture.componentInstance.min.set(min);
    fixture.componentInstance.max.set(max);
    fixture.detectChanges();
    document.body.append(fixture.nativeElement);
    return fixture;
}

const items = (root: HTMLElement) =>
    [...root.querySelectorAll(".repeatable-fieldset-item")] as HTMLFieldSetElement[];
const legends = (root: HTMLElement) =>
    items(root).map((el) => el.querySelector("legend")?.textContent);
const button = (root: HTMLElement, text: string) =>
    [...root.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;

describe("RepeatableFieldset", () => {
    test("Enter adds the first row, then Tab and Space remove it and return to Add", async () => {
        const fixture = make([]);
        const user = userEvent.setup();
        const root = document.querySelector(".repeatable-fieldset")!;
        const addButton = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-add")!;
        addButton.focus();
        await user.keyboard("{Enter}");
        fixture.detectChanges();
        await fixture.whenStable();
        expect(root.getAttribute("data-count")).toBe("1");
        expect(document.activeElement).toBe(root.querySelector("input"));
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("Medicine 1 added");
        await user.tab();
        expect(document.activeElement).toBe(root.querySelector(".repeatable-fieldset-remove"));
        await user.keyboard(" ");
        fixture.detectChanges();
        await fixture.whenStable();
        expect(root.getAttribute("data-count")).toBe("0");
        expect(document.activeElement).toBe(addButton);
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe(
            "Medicine 1 removed",
        );
        fixture.nativeElement.remove();
    });

    test("prevented add and remove actions leave the count and status untouched", async () => {
        const fixture = make([{ name: "Aspirin" }]);
        const root = document.querySelector(".repeatable-fieldset")!;
        for (const kind of ["add", "remove"]) {
            const control = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-" + kind)!;
            control.addEventListener("click", (event) => event.preventDefault(), {
                once: true,
                capture: true,
            });
            control.click();
            fixture.detectChanges();
            await fixture.whenStable();
            expect(root.getAttribute("data-count")).toBe("1");
            expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("");
        }
        fixture.nativeElement.remove();
    });

    test("add appends an item, renumbers, announces, and moves focus to its first field", async () => {
        const fixture = make([{ name: "Aspirin" }]);
        const root: HTMLElement = fixture.nativeElement;
        button(root, "Add another medicine").click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(legends(root)).toEqual(["Medicine 1", "Medicine 2"]);
        expect(document.activeElement).toBe(items(root)[1].querySelector("input"));
        expect(root.querySelector('[role="status"]')?.textContent).toBe("Medicine 2 added");
        fixture.nativeElement.remove();
    });

    test("remove takes out that item, keeps the others, and moves focus to the add button", async () => {
        const fixture = make([{ name: "Aspirin" }, { name: "Metformin" }, { name: "Ramipril" }]);
        const root: HTMLElement = fixture.nativeElement;
        button(root, "Remove medicine 2").click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(legends(root)).toEqual(["Medicine 1", "Medicine 2"]);
        expect(fixture.componentInstance.items.map((x) => x.name)).toEqual(["Aspirin", "Ramipril"]);
        expect(document.activeElement).toBe(button(root, "Add another medicine"));
        fixture.nativeElement.remove();
    });

    test("min leaves out the remove buttons; max disables the add button", () => {
        const root: HTMLElement = make([{ name: "Aspirin" }], 1, 1).nativeElement;
        expect(root.querySelector(".repeatable-fieldset-remove")).toBeNull();
        expect(button(root, "Add another medicine").disabled).toBe(true);
        root.remove();
    });
});

test("a factory changing the list supersedes the pending add", async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.newItem = () => {
        host.items.push({ name: "B" });
        return { name: "stale" };
    };
    host.items = [{ name: "A" }];
    host.max.set(2);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    button(fixture.nativeElement, "Add another medicine").click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.items.map((row) => row.name)).toEqual(["A", "B"]);
    expect(button(fixture.nativeElement, "Add another medicine").disabled).toBe(true);
    expect(fixture.nativeElement.querySelector("[role=status]").textContent.trim()).toBe("");
    fixture.nativeElement.remove();
});

test("a pending remove cannot delete a replacement at the same index", async () => {
    const fixture = make([{ name: "A" }]);
    const host = fixture.componentInstance;
    const remove = button(fixture.nativeElement, "Remove medicine 1");
    host.items[0] = { name: "B" };
    remove.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.items.map((row) => row.name)).toEqual(["B"]);
    expect(fixture.nativeElement.querySelector("[role=status]").textContent.trim()).toBe("");
    fixture.nativeElement.remove();
});
