import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/DropdownMenu.vue";

describe("DropdownMenu", () => {
    test("renders a toggle button", () => {
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        expect(screen.getByRole("button", { name: "Options" })).toBeTruthy();
    });

    test("button has aria-haspopup", () => {
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        expect(screen.getByRole("button").getAttribute("aria-haspopup")).toBe("true");
    });

    test("button shows aria-expanded false when closed", () => {
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("menu hidden when closed", () => {
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("clicking button opens menu", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("menu")).toBeTruthy();
    });

    test("button shows aria-expanded true when open", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: { label: "Options" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
    });

    test("ArrowDown navigates items", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: { label: "Options", open: true },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[1]);
    });

    test("ArrowUp navigates items", () => {
        render(Subject, {
            props: { label: "Options", open: true },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        const items = screen.getAllByRole("menuitem");
        items[1].focus();
        items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
        expect(document.activeElement).toBe(items[0]);
    });

    test("Escape closes menu", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: { label: "Options", open: true },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        screen.getByRole("menu").focus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "Options", "data-testid": "dd" },
            slots: {
                default:
                    "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Delete</li>",
            },
        });
        expect(screen.getByTestId("dd")).toBeTruthy();
    });

    test("subjectLabel is a non-interactive first part that names the menu", () => {
        const { container } = render(Subject, {
            props: {
                label: "Actions",
                open: true,
                subjectLabel: "Ada Lovelace, blood pressure 3 Nov",
            },
            slots: { default: '<div role="menuitem" tabindex="-1">Edit</div>' },
        });
        const menu = container.querySelector("[role='menu']") as HTMLElement;
        const subject = menu.firstElementChild as HTMLElement;
        expect(subject.className).toBe("dropdown-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(menu.hasAttribute("aria-label")).toBe(false);
        expect(menu.getAttribute("aria-labelledby")).toBe(subject.id);
        expect(subject.textContent?.trim()).toBe("Ada Lovelace, blood pressure 3 Nov");
    });
});

describe("closing puts focus back on the trigger (tasks.md P96-T35)", () => {
    const items =
        "<li role='menuitem' tabindex='-1'>Edit</li><li role='menuitem' tabindex='-1'>Copy</li><li role='menuitem' tabindex='-1'>Delete</li>";

    test("Escape on an item focuses the trigger", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true }, slots: { default: items } });
        screen.getAllByRole("menuitem")[1].focus();
        await user.keyboard("{Escape}");
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Options" }));
    });

    test("Escape on the menu itself focuses the trigger", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true }, slots: { default: items } });
        screen.getByRole("menu").focus();
        await user.keyboard("{Escape}");
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Options" }));
    });

    test("a chosen item focuses the trigger, by Enter or by a click", async () => {
        const user: UserEvent = userEvent.setup();
        const { rerender } = render(Subject, {
            props: { label: "Options", open: true },
            slots: { default: items },
        });
        screen.getAllByRole("menuitem")[0].focus();
        await user.keyboard("{Enter}");
        const trigger = screen.getByRole("button", { name: "Options" });
        expect(document.activeElement).toBe(trigger);
        await rerender({ label: "Options", open: false });
        await rerender({ label: "Options", open: true });
        await user.click(screen.getAllByRole("menuitem")[2]);
        expect(document.activeElement).toBe(trigger);
    });

    test("focus an item's action moved elsewhere stays there", async () => {
        const user: UserEvent = userEvent.setup();
        const elsewhere = document.createElement("button");
        document.body.append(elsewhere);
        render(Subject, {
            props: { label: "Options", open: true },
            slots: { default: "<li role='menuitem' tabindex='-1' id='rename'>Rename</li>" },
        });
        const item = screen.getByRole("menuitem");
        item.addEventListener("click", () => elsewhere.focus());
        item.focus();
        await user.keyboard("{Enter}");
        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });
});
