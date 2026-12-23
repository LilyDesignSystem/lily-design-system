import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";

import SortableListItem from "./SortableListItem.vue";

describe("SortableListItem", () => {
    function row(onMoveDown: () => void) {
        render(SortableListItem, {
            props: { moveUpLabel: "Up", moveDownLabel: "Down", onMoveDown },
        });
        const [up, down] = screen.getAllByRole("button");

        return { up, down };
    }

    test("Enter and Space report one move each and keep the button ready for another", async () => {
        const user = userEvent.setup();
        const move = vi.fn();
        const { down } = row(move);
        down.focus();
        await user.keyboard("{Enter}");
        expect(move).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(move).toHaveBeenCalledTimes(2);
        expect(document.activeElement).toBe(down);
        expect(down.getAttribute("aria-label")).toBe("Down");
    });

    test("respects focus moved by a consumer during the move callback", async () => {
        const { up, down } = row(() => up.focus());
        down.focus();
        down.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("a later focus change wins over a delayed render", async () => {
        const { up, down } = row(vi.fn());
        down.focus();
        down.click();
        await Promise.resolve();
        up.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("a prevented click does not report a move or change focus", async () => {
        const move = vi.fn();
        const { up, down } = row(move);
        up.focus();
        down.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        down.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(move).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(up);
    });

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
