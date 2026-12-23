import { cleanup, fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import SortableList from "./SortableList.vue";
import SortableListItem from "./SortableListItem.vue";

afterEach(cleanup);

const button = (name: string) => screen.getByRole("button", { name });

describe("SortableList", () => {
    test("is an ordered list named by its label", () => {
        const { container } = render({
            components: { SortableList, SortableListItem },
            setup: () => ({}),
            template: `<SortableList label="Priorities" class="extra"><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</SortableListItem><SortableListItem move-up-label="Move Eggs up" move-down-label="Move Eggs down">Eggs</SortableListItem></SortableList>`,
        });
        const list = screen.getByRole("list", { name: "Priorities" });
        expect(list.tagName).toBe("OL");
        expect(list.className).toContain("sortable-list");
        expect(list.className).toContain("extra");
        expect(container.querySelectorAll("li.sortable-list-item")).toHaveLength(2);
    });
});

describe("SortableListItem", () => {
    test("renders its content and two named move buttons", () => {
        render({
            components: { SortableList, SortableListItem },
            setup: () => ({}),
            template: `<ul><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</SortableListItem></ul>`,
        });
        const li = screen.getByRole("listitem");
        expect(li.className).toContain("sortable-list-item");
        expect(li.textContent).toContain("Milk");
        expect(button("Move Milk up").className).toBe("sortable-list-item-up");
        expect(button("Move Milk down").className).toBe("sortable-list-item-down");
        expect(button("Move Milk up").hasAttribute("aria-disabled")).toBe(false);
    });

    test("each button reports its move and keeps focus", async () => {
        const onMoveUp = vi.fn();
        const onMoveDown = vi.fn();
        render({
            components: { SortableList, SortableListItem },
            setup: () => ({ onMoveUp, onMoveDown }),
            template: `<ul><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down" @move-up="onMoveUp" @move-down="onMoveDown">Milk</SortableListItem></ul>`,
        });
        const up = button("Move Milk up");
        up.focus();
        await fireEvent.click(up);
        await fireEvent.click(button("Move Milk down"));
        expect(onMoveUp).toHaveBeenCalledTimes(1);
        expect(onMoveDown).toHaveBeenCalledTimes(1);
        await vi.waitFor(() => expect(document.activeElement).toBe(button("Move Milk down")));
    });

    test("at both ends the buttons are aria-disabled and do nothing", async () => {
        const onMoveUp = vi.fn();
        const onMoveDown = vi.fn();
        render({
            components: { SortableList, SortableListItem },
            setup: () => ({ onMoveUp, onMoveDown }),
            template: `<ul><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down" first last @move-up="onMoveUp" @move-down="onMoveDown">Milk</SortableListItem></ul>`,
        });
        expect(button("Move Milk up").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Milk down").getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(button("Move Milk up"));
        await fireEvent.click(button("Move Milk down"));
        expect(onMoveUp).not.toHaveBeenCalled();
        expect(onMoveDown).not.toHaveBeenCalled();
    });

    test("focus is put back on the pressed button if a re-render moved it away", async () => {
        // Reinsert the same keyed row so the browser drops focus to the body.
        let dropped = false;
        const onMoveDown = vi.fn(() => {
            const row = button("Move Milk down").closest("li")!;
            const list = row.parentElement!;
            row.remove();
            list.append(row);
            dropped = document.activeElement === document.body;
        });
        render({
            components: { SortableList, SortableListItem },
            setup: () => ({ onMoveDown }),
            template: `<ul><SortableListItem move-up-label="Move Milk up" move-down-label="Move Milk down" @move-down="onMoveDown">Milk</SortableListItem></ul>`,
        });
        const down = button("Move Milk down");
        down.focus();
        await fireEvent.click(down);
        expect(dropped).toBe(true);
        await vi.waitFor(() => expect(document.activeElement).toBe(down));
    });
});
