import { render, screen } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";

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
        expect(li.querySelectorAll("button")).toHaveLength(2);
    });

    const labels = {
        moveUpLabel: "Move Milk up",
        moveDownLabel: "Move Milk down",
        moveFirstLabel: "Move Milk to the top",
        moveLastLabel: "Move Milk to the bottom",
    };

    test("move to the top and the bottom: two more buttons around up and down, emitting and keeping focus (P77-T3)", async () => {
        const { emitted } = render(SortableListItem, { props: labels, slots: { default: "Milk" } });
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
        screen.getByRole("button", { name: "Move Milk to the bottom" }).click();
        expect(emitted().moveFirst).toHaveLength(1);
        expect(emitted().moveLast).toHaveLength(1);
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(
                screen.getByRole("button", { name: "Move Milk to the bottom" }),
            ),
        );
    });

    test("at the ends move to the top and the bottom are aria-disabled and do nothing (P77-T3)", () => {
        const { emitted } = render(SortableListItem, {
            props: { ...labels, first: true, last: true },
            slots: { default: "Milk" },
        });
        const top = screen.getByRole("button", { name: "Move Milk to the top" });
        const bottom = screen.getByRole("button", { name: "Move Milk to the bottom" });
        expect(top.getAttribute("aria-disabled")).toBe("true");
        expect(bottom.getAttribute("aria-disabled")).toBe("true");
        top.click();
        bottom.click();
        expect(emitted().moveFirst).toBeUndefined();
        expect(emitted().moveLast).toBeUndefined();
    });
});
