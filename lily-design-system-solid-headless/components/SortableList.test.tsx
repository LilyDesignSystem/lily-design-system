import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, test, vi } from "vitest";

import SortableList from "./SortableList";
import SortableListItem from "./SortableListItem";

afterEach(cleanup);

const button = (name: string) => screen.getByRole("button", { name });

describe("SortableList", () => {
    test("is an ordered list named by its label", () => {
        const { container } = render(() => (
            <SortableList
                label="Priorities"
                class="extra"
            >
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                >
                    Milk
                </SortableListItem>
                <SortableListItem
                    moveUpLabel="Move Eggs up"
                    moveDownLabel="Move Eggs down"
                >
                    Eggs
                </SortableListItem>
            </SortableList>
        ));
        const list = screen.getByRole("list", { name: "Priorities" });
        expect(list.tagName).toBe("OL");
        expect(list.className).toContain("sortable-list");
        expect(list.className).toContain("extra");
        expect(container.querySelectorAll("li.sortable-list-item")).toHaveLength(2);
    });
});

describe("SortableListItem", () => {
    test("renders its content and two named move buttons", () => {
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
        expect(li.textContent).toContain("Milk");
        expect(button("Move Milk up").className).toBe("sortable-list-item-up");
        expect(button("Move Milk down").className).toBe("sortable-list-item-down");
        expect(button("Move Milk up").hasAttribute("aria-disabled")).toBe(false);
    });

    test("each button reports its move and keeps focus", async () => {
        const onMoveUp = vi.fn();
        const onMoveDown = vi.fn();
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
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
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                    first
                    last
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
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
        render(() => (
            <ul>
                <SortableListItem
                    moveUpLabel="Move Milk up"
                    moveDownLabel="Move Milk down"
                    onMoveDown={onMoveDown}
                >
                    Milk
                </SortableListItem>
            </ul>
        ));
        const down = button("Move Milk down");
        down.focus();
        await fireEvent.click(down);
        expect(dropped).toBe(true);
        await vi.waitFor(() => expect(document.activeElement).toBe(down));
    });
});
