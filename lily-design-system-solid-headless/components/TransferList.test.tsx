import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./TransferList";

describe("TransferList", () => {
    test("renders a group with the transfer-list root class", () => {
        render(() => (
            <Subject
                label="Permissions"
                sourceLabel="Available"
                targetLabel="Selected"
                source={<ul>src</ul>}
                target={<ul>tgt</ul>}
            />
        ));

        const group: HTMLElement = screen.getByRole("group", { name: "Permissions" });
        expect(group.className.includes("transfer-list")).toBe(true);
    });

    test("renders source section with sourceLabel as aria-label", () => {
        const { container } = render(() => (
            <Subject
                label="x"
                sourceLabel="Available"
                targetLabel="Selected"
                source={<ul>src</ul>}
                target={<ul>tgt</ul>}
            />
        ));

        const section: HTMLElement = container.querySelector(
            ".transfer-list-source",
        ) as HTMLElement;
        expect(section.tagName).toBe("SECTION");
        expect(section.getAttribute("aria-label")).toBe("Available");
        expect(section.textContent).toContain("src");
    });

    test("renders target section with targetLabel as aria-label", () => {
        const { container } = render(() => (
            <Subject
                label="x"
                sourceLabel="Available"
                targetLabel="Selected"
                source={<ul>src</ul>}
                target={<ul>tgt</ul>}
            />
        ));

        const section: HTMLElement = container.querySelector(
            ".transfer-list-target",
        ) as HTMLElement;
        expect(section.tagName).toBe("SECTION");
        expect(section.getAttribute("aria-label")).toBe("Selected");
        expect(section.textContent).toContain("tgt");
    });

    test("renders actions when provided", () => {
        const { container } = render(() => (
            <Subject
                label="x"
                sourceLabel="A"
                targetLabel="B"
                source={<ul>s</ul>}
                target={<ul>t</ul>}
                actions={<button>Move</button>}
            />
        ));

        const actionsEl: HTMLElement | null = container.querySelector(".transfer-list-actions");
        expect(actionsEl).toBeTruthy();
        expect(actionsEl?.textContent).toContain("Move");
    });

    test("does not render actions container when no actions provided", () => {
        const { container } = render(() => (
            <Subject
                label="x"
                sourceLabel="A"
                targetLabel="B"
                source={<ul>s</ul>}
                target={<ul>t</ul>}
            />
        ));

        expect(container.querySelector(".transfer-list-actions")).toBeNull();
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                label="x"
                sourceLabel="A"
                targetLabel="B"
                source={<ul>s</ul>}
                target={<ul>t</ul>}
                id="transfer-1"
            />
        ));

        const group: HTMLElement = screen.getByRole("group");
        expect(group.getAttribute("id")).toBe("transfer-1");
    });
});

describe("TransferList — focus after a move (P75-T6)", () => {
    const pick = (root: ParentNode) => ({
        button: root.querySelector<HTMLButtonElement>("[data-transfer-to]")!,
        target: root.querySelector<HTMLElement>('.transfer-list-target [role="listbox"]')!,
    });
    function setup() {
        const { container } = render(() => (
            <Subject
                label="Roles"
                sourceLabel="Available"
                targetLabel="Selected"
                source={
                    <ul
                        role="listbox"
                        tabindex={0}
                        aria-label="Available"
                    >
                        <li role="option">Admin</li>
                    </ul>
                }
                actions={
                    <button
                        type="button"
                        data-transfer-to="target"
                    >
                        Add
                    </button>
                }
                target={
                    <ul
                        role="listbox"
                        tabindex={0}
                        aria-label="Selected"
                    />
                }
            />
        ));
        return pick(container);
    }
    const later = () => new Promise((r) => setTimeout(r, 5));

    test("focus stays on the move button while it still has work", async () => {
        const { button } = setup();
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(button);
    });

    test("focus follows the items when the move leaves the button disabled", async () => {
        const { button, target } = setup();
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("a move button removed during its click still sends focus to the destination", async () => {
        const { button, target } = setup();
        const icon = button.appendChild(document.createElement("span"));
        button.addEventListener("click", () => button.remove());
        button.focus();
        icon.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("a listbox can forward focus to its active option without the fallback taking over", async () => {
        const { button, target } = setup();
        const option = target.appendChild(document.createElement("li"));
        option.setAttribute("role", "option");
        option.tabIndex = -1;
        const filter = document.createElement("input");
        target.before(filter);
        target.addEventListener("focus", () => option.focus());
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(option);
    });
});
