import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test, vi } from "vitest";

import SortableListItem from "./SortableListItem";

describe("SortableListItem", () => {
    test("is a list item with two named move buttons; its moves are tested in SortableList's tests", () => {
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
        const li = screen.getByRole("listitem");
        expect(li.className).toContain("sortable-list-item");
        expect(screen.getByRole("button", { name: "Move Milk up" }).getAttribute("type")).toBe(
            "button",
        );
        expect(screen.getByRole("button", { name: "Move Milk down" }).getAttribute("type")).toBe(
            "button",
        );
        expect(li.querySelectorAll("button")).toHaveLength(2);
    });

    test("move to the top and the bottom: two more buttons around up and down, reporting and keeping focus (P77-T3)", async () => {
        const onMoveFirst = vi.fn();
        const onMoveLast = vi.fn();
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                    moveFirstLabel="Move Milk to the top"
                    moveLastLabel="Move Milk to the bottom"
                    onMoveFirst={onMoveFirst}
                    onMoveLast={onMoveLast}
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
        const li = screen.getByRole("listitem");
        expect(Array.from(li.querySelectorAll("button"), (b) => b.className)).toEqual([
            "sortable-list-item-first",
            "sortable-list-item-up",
            "sortable-list-item-down",
            "sortable-list-item-last",
        ]);
        const top = screen.getByRole("button", { name: "Move Milk to the top" });
        top.focus();
        top.click();
        expect(onMoveFirst).toHaveBeenCalledTimes(1);
        await vi.waitFor(() => expect(document.activeElement).toBe(top));
        screen.getByRole("button", { name: "Move Milk to the bottom" }).click();
        expect(onMoveLast).toHaveBeenCalledTimes(1);
    });

    test("at the ends move to the top and the bottom are aria-disabled and do nothing (P77-T3)", () => {
        const onMoveFirst = vi.fn();
        const onMoveLast = vi.fn();
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                    moveFirstLabel="Move Milk to the top"
                    moveLastLabel="Move Milk to the bottom"
                    onMoveFirst={onMoveFirst}
                    onMoveLast={onMoveLast}
                    first
                    last
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
        const top = screen.getByRole("button", { name: "Move Milk to the top" });
        const bottom = screen.getByRole("button", { name: "Move Milk to the bottom" });
        expect(top.getAttribute("aria-disabled")).toBe("true");
        expect(bottom.getAttribute("aria-disabled")).toBe("true");
        top.click();
        bottom.click();
        expect(onMoveFirst).not.toHaveBeenCalled();
        expect(onMoveLast).not.toHaveBeenCalled();
    });
});
