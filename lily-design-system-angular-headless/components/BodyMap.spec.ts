import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import { BodyMap } from "./BodyMap";

@Component({
    standalone: true,
    imports: [BodyMap],
    template: `<lily-body-map [form]="owner" [disabled]="disabled()" label="Where is the pain?" name="sites" [regions]="regions" [(selected)]="selected"><svg viewBox="0 0 10 10"><circle data-region="head" r="2" cx="5" cy="2"></circle><rect data-region="left-arm" x="0" y="4" width="2" height="4"></rect></svg></lily-body-map>`,
})
class Host {
    owner?: string;
    disabled = signal(false);
    regions = [
        { id: "head", label: "Head" },
        { id: "left-arm", label: "Left arm" },
    ];
    selected: string[] = [];
}

describe("BodyMap", () => {
    test("a fieldset with a legend; Space and a click on the drawing toggle checkboxes", async () => {
        const user = userEvent.setup();
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        document.body.appendChild(fixture.nativeElement);
        const root = fixture.nativeElement.querySelector("fieldset.body-map") as HTMLElement;
        expect(root.querySelector("legend")?.textContent).toBe("Where is the pain?");
        expect(root.querySelector(".body-map-figure")?.getAttribute("aria-hidden")).toBe("true");
        const boxes = root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
        boxes[0].focus();
        await user.keyboard(" ");
        fixture.detectChanges();
        expect(boxes[0].checked).toBe(true);
        expect(
            root.querySelector('circle[data-region="head"]')?.getAttribute("data-selected"),
        ).toBe("true");
        await user.click(root.querySelector('rect[data-region="left-arm"]') as Element);
        fixture.detectChanges();
        expect(fixture.componentInstance.selected).toEqual(["head", "left-arm"]);
        expect(
            [...root.querySelectorAll<HTMLInputElement>('input[name="sites"]:checked')].map(
                (i) => i.value,
            ),
        ).toEqual(["head", "left-arm"]);
    });
});

test("the external form, checkboxes and drawing agree after cancellation, reset and immediate edits", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "map-owner";
    try {
        const fixture = TestBed.createComponent(Host);
        fixture.componentInstance.owner = form.id;
        fixture.componentInstance.selected = ["head"];
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        const group = document.querySelector<HTMLFieldSetElement>("fieldset.body-map")!;
        const [head, arm] = group.querySelectorAll<HTMLInputElement>("input");
        const shape = group.querySelector("rect")!;
        const clickShape = () =>
            shape.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        const check = (values: string[]) => {
            expect(new FormData(form).getAll("sites")).toEqual(values);
            expect([head.checked, arm.checked]).toEqual(
                ["head", "left-arm"].map((id) => values.includes(id)),
            );
            expect(
                [...group.querySelectorAll("[data-selected]")].map((node) =>
                    node.getAttribute("data-region"),
                ),
            ).toEqual(values);
            expect(fixture.componentInstance.selected).toEqual(values);
        };
        const settle = async (action: () => void) => {
            action();
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
        };
        check(["head"]);
        await settle(() => head.click());
        check([]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        await settle(() => form.reset());
        check([]);
        await settle(() => {
            form.reset();
            clickShape();
        });
        check(["head", "left-arm"]);
        await settle(() => {
            form.reset();
            head.click();
        });
        check([]);
        await settle(() => form.reset());
        check(["head"]);
        shape.addEventListener("click", (event) => event.preventDefault(), { once: true });
        await settle(clickShape);
        check(["head"]);
        fixture.componentInstance.disabled.set(true);
        fixture.detectChanges();
        expect(group.disabled).toBe(true);
        await settle(clickShape);
        fixture.componentInstance.disabled.set(false);
        fixture.detectChanges();
        check(["head"]);
    } finally {
        form.remove();
    }
});
