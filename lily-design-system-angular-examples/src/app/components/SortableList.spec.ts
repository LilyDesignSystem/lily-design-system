import { describe, expect, test, vi } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SortableList } from "./SortableList";
import { SortableListItem } from "./SortableListItem";

@Component({
    standalone: true,
    imports: [SortableList, SortableListItem],
    template: `<lily-sortable-list label="Priorities" className="extra">
        @for (item of items; track item; let i = $index, isFirst = $first, isLast = $last) {
            <li
                lily-sortable-list-item
                [moveUpLabel]="'Move ' + item + ' up'"
                [moveDownLabel]="'Move ' + item + ' down'"
                [first]="isFirst"
                [last]="isLast"
                (moveUp)="move(i, i - 1)"
                (moveDown)="move(i, i + 1)"
            >{{ item }}</li>
        }
    </lily-sortable-list>`,
})
class Host {
    items = ["Milk", "Eggs", "Bread"];
    move(from: number, to: number): void {
        const next = [...this.items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        this.items = next;
    }
}

function make() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    document.body.append(root);
    const button = (name: string) =>
        [...root.querySelectorAll("button")].find((b) => b.textContent!.trim() === name)!;
    const order = () =>
        [...root.querySelectorAll("li")].map((li) => li.firstChild!.textContent!.trim());
    return { fixture, root, button, order };
}

describe("SortableList", () => {
    test("is an ordered list named by its label, of items with two named buttons", () => {
        const { root, button } = make();
        const ol = root.querySelector("ol")!;
        expect(ol.className).toContain("sortable-list");
        expect(ol.classList.contains("extra")).toBe(true);
        expect(ol.getAttribute("aria-label")).toBe("Priorities");
        const li = ol.querySelector(":scope > li")!;
        expect(li.className).toContain("sortable-list-item");
        expect(button("Move Milk up").getAttribute("aria-label")).toBe("Move Milk up");
        expect(button("Move Milk up").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Bread down").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Eggs up").hasAttribute("aria-disabled")).toBe(false);
    });

    test("moving reorders the consumer's list and keeps focus on the pressed button", async () => {
        const { fixture, button, order } = make();
        const down = button("Move Milk down");
        down.focus();
        down.click();
        fixture.detectChanges();
        expect(order()).toEqual(["Eggs", "Milk", "Bread"]);
        await vi.waitFor(() => expect(document.activeElement).toBe(button("Move Milk down")));
        button("Move Bread up").click();
        fixture.detectChanges();
        expect(order()).toEqual(["Eggs", "Bread", "Milk"]);
        expect(button("Move Milk down").getAttribute("aria-disabled")).toBe("true");
    });

    test("an aria-disabled button does nothing", () => {
        const { fixture, button, order } = make();
        button("Move Milk up").click();
        button("Move Bread down").click();
        fixture.detectChanges();
        expect(order()).toEqual(["Milk", "Eggs", "Bread"]);
    });
});
