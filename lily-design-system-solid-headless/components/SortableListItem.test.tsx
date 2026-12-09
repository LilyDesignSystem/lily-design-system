import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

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
    });
});
