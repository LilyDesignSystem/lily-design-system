import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import SortableListItem from "./SortableListItem.vue";

describe("SortableListItem", () => {
    test("is a list item with two named move buttons; its moves are tested in SortableList's tests", () => {
        render({
            components: { SortableListItem },
            template: `<ul><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</SortableListItem></ul>`,
        });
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
