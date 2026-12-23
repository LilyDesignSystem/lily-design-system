import { createRawSnippet } from "svelte";
import Subject from "./SortableListItem.svelte";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Harness from "../SortableList/SortableListHarness.test.svelte";

describe("SortableListItem", () => {
    test("is a list item with two named move buttons; its moves are tested in SortableList's tests", () => {
        render(Harness, { props: { mode: "item" } });
        const li = screen.getByRole("listitem");
        expect(li.className).toContain("sortable-list-item");
        expect(screen.getByRole("button", { name: "Move Milk up" }).getAttribute("type")).toBe(
            "button",
        );
        expect(screen.getByRole("button", { name: "Move Milk down" }).getAttribute("type")).toBe(
            "button",
        );
    });

    test("a cancelled click does not move the row", () => {
        const onMoveDown = vi.fn();
        render(Subject, {
            props: {
                moveUpLabel: "Up",
                moveDownLabel: "Down",
                children: createRawSnippet(() => ({ render: () => "<span>Milk</span>" })),
                onMoveDown,
            },
        });
        const button = screen.getByRole("button", { name: "Down" });
        button.addEventListener("click", (event) => event.preventDefault(), { capture: true });
        button.click();
        expect(onMoveDown).not.toHaveBeenCalled();
    });
});
