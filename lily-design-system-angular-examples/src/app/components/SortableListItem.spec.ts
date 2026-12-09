import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SortableListItem } from "./SortableListItem";

@Component({
    standalone: true,
    imports: [SortableListItem],
    template: `<ul><li lily-sortable-list-item moveUpLabel="Move Milk up" moveDownLabel="Move Milk down">Milk</li></ul>`,
})
class Host {}

describe("SortableListItem", () => {
    test("is the native li with two named move buttons; its moves are tested in SortableList's spec", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const li = (fixture.nativeElement as HTMLElement).querySelector("ul > li")!;
        expect(li.className).toContain("sortable-list-item");
        const buttons = li.querySelectorAll("button");
        expect(buttons).toHaveLength(2);
        expect(buttons[0].className).toBe("sortable-list-item-up");
        expect(buttons[1].className).toBe("sortable-list-item-down");
    });
});
