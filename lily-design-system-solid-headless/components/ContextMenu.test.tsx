import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./ContextMenu";

const menuItems = () => (
    <>
        <div
            role="menuitem"
            tabindex={-1}
        >
            Cut
        </div>
        <div
            role="menuitem"
            tabindex={-1}
        >
            Copy
        </div>
        <div
            role="menuitem"
            tabindex={-1}
        >
            Paste
        </div>
    </>
);

describe("ContextMenu", () => {
    test("hidden when open is false", () => {
        render(() => (
            <Subject
                label="Actions"
                open={false}
            >
                {menuItems()}
            </Subject>
        ));
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("visible when open is true", () => {
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        expect(screen.getByRole("menu", { name: "Actions" })).toBeTruthy();
    });

    test("renders children", () => {
        render(() => (
            <Subject
                label="Actions"
                open
            >
                Custom Content
            </Subject>
        ));
        expect(screen.getByRole("menu").textContent).toContain("Custom Content");
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="Actions"
                open
                data-testid="ctx"
            >
                {menuItems()}
            </Subject>
        ));
        expect(screen.getByTestId("ctx")).toBeTruthy();
    });

    test("has correct aria-label", () => {
        render(() => (
            <Subject
                label="File actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        expect(screen.getByRole("menu").getAttribute("aria-label")).toBe("File actions");
    });

    test("ArrowDown navigates to next item", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[1]);
    });

    test("ArrowUp navigates to previous item", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        const items = screen.getAllByRole("menuitem");
        items[1].focus();
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("ArrowDown wraps from last to first", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        const items = screen.getAllByRole("menuitem");
        items[2].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("Home moves focus to first item", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        const items = screen.getAllByRole("menuitem");
        items[2].focus();
        await user.keyboard("{Home}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("End moves focus to last item", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="Actions"
                open
            >
                {menuItems()}
            </Subject>
        ));
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{End}");
        expect(document.activeElement).toBe(items[2]);
    });

    test("subjectLabel is a non-interactive first part that names the menu", () => {
        const { container } = render(() => (
            <Subject
                label="Actions"
                open
                subjectLabel="Ada Lovelace, blood pressure 3 Nov"
            >
                <div
                    role="menuitem"
                    tabindex={-1}
                >
                    Edit
                </div>
            </Subject>
        ));
        const menu = container.querySelector("[role='menu']") as HTMLElement;
        const subject = menu.firstElementChild as HTMLElement;
        expect(subject.className).toBe("context-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(menu.hasAttribute("aria-label")).toBe(false);
        expect(menu.getAttribute("aria-labelledby")).toBe(subject.id);
        expect(subject.textContent).toBe("Ada Lovelace, blood pressure 3 Nov");
    });

    // With every item disabled the menu takes focus, so it is heard and Escape reaches it (tasks.md P85-T17).
    test("focuses the menu itself when no item can be used", async () => {
        render(() => (
            <Subject
                label="Actions"
                open
            >
                <button
                    role="menuitem"
                    tabindex={-1}
                    aria-disabled="true"
                >
                    No
                </button>
            </Subject>
        ));
        await Promise.resolve();
        expect(document.activeElement?.getAttribute("role")).toBe("menu");
    });
});
