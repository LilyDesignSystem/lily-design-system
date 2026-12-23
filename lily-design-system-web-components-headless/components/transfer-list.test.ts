import { afterEach, describe, expect, test } from "vitest";

import { TransferList } from "./transfer-list.js";

if (!customElements.get("lily-transfer-list")) {
    customElements.define("lily-transfer-list", TransferList);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("TransferList", () => {
    test("carries the base class and role=group with aria-label", () => {
        const host = render(
            '<lily-transfer-list label="Assign roles" source-label="Available" target-label="Selected"></lily-transfer-list>',
        );

        expect(host.classList.contains("transfer-list")).toBe(true);
        expect(host.getAttribute("role")).toBe("group");
        expect(host.getAttribute("aria-label")).toBe("Assign roles");
    });

    test("renders source content inside .transfer-list-source with aria-label", () => {
        const host = render(
            '<lily-transfer-list label="Assign roles" source-label="Available roles" target-label="Selected roles">' +
                '<ul role="listbox" slot="source"><li>Admin</li></ul>' +
                '<ul role="listbox" slot="target"></ul>' +
                "</lily-transfer-list>",
        );

        const source = host.querySelector(".transfer-list-source") as HTMLElement;
        expect(source.tagName).toBe("SECTION");
        expect(source.getAttribute("aria-label")).toBe("Available roles");
        expect(source.querySelector("li")?.textContent).toBe("Admin");
    });

    test("renders target content inside .transfer-list-target with aria-label", () => {
        const host = render(
            '<lily-transfer-list label="Assign roles" source-label="Available roles" target-label="Selected roles">' +
                '<ul role="listbox" slot="source"></ul>' +
                '<ul role="listbox" slot="target"><li>Editor</li></ul>' +
                "</lily-transfer-list>",
        );

        const target = host.querySelector(".transfer-list-target") as HTMLElement;
        expect(target.getAttribute("aria-label")).toBe("Selected roles");
        expect(target.querySelector("li")?.textContent).toBe("Editor");
    });

    test("renders actions content inside .transfer-list-actions only when provided", () => {
        const withActions = render(
            '<lily-transfer-list label="Assign roles" source-label="Available" target-label="Selected">' +
                '<ul slot="source"></ul>' +
                '<div slot="actions"><button type="button">→</button></div>' +
                '<ul slot="target"></ul>' +
                "</lily-transfer-list>",
        );
        expect(withActions.querySelector(".transfer-list-actions button")).toBeTruthy();

        document.body.innerHTML = "";

        const withoutActions = render(
            '<lily-transfer-list label="Assign roles" source-label="Available" target-label="Selected">' +
                '<ul slot="source"></ul>' +
                '<ul slot="target"></ul>' +
                "</lily-transfer-list>",
        );
        expect(withoutActions.querySelector(".transfer-list-actions")).toBeNull();
    });

    test("preserves DOM order: source, actions, target", () => {
        const host = render(
            '<lily-transfer-list label="Assign roles" source-label="Available" target-label="Selected">' +
                '<ul slot="source"></ul>' +
                '<div slot="actions"></div>' +
                '<ul slot="target"></ul>' +
                "</lily-transfer-list>",
        );

        const classes = Array.from(host.children).map((el) => el.className);
        expect(classes).toEqual([
            "transfer-list-source",
            "transfer-list-actions",
            "transfer-list-target",
        ]);
    });
});

describe("TransferList follows its attributes (P50-T28)", () => {
    test("shows a change to its labels and class", () => {
        const host = render(
            '<lily-transfer-list label="Old" source-label="From" target-label="To"><ul slot="source"></ul><ul slot="target"></ul></lily-transfer-list>',
        );
        host.setAttribute("label", "New");
        host.setAttribute("source-label", "Available");
        host.removeAttribute("target-label");
        host.setAttribute("class", "wide");
        expect(host.className).toBe("transfer-list wide");
        expect(host.getAttribute("aria-label")).toBe("New");
        expect(host.querySelector(".transfer-list-source")?.getAttribute("aria-label")).toBe(
            "Available",
        );
        expect(host.querySelector(".transfer-list-target")?.hasAttribute("aria-label")).toBe(false);
    });
});

describe("TransferList — focus after a move (P75-T6)", () => {
    const pick = (root: ParentNode) => ({
        button: root.querySelector<HTMLButtonElement>("[data-transfer-to]")!,
        target: root.querySelector<HTMLElement>('.transfer-list-target [role="listbox"]')!,
    });
    function setup() {
        document.body.innerHTML =
            '<lily-transfer-list label="Roles" source-label="Available" target-label="Selected">' +
            '<ul slot="source" role="listbox" tabindex="0" aria-label="Available"><li role="option">Admin</li></ul>' +
            '<button slot="actions" type="button" data-transfer-to="target">Add</button>' +
            '<ul slot="target" role="listbox" tabindex="0" aria-label="Selected"></ul>' +
            "</lily-transfer-list>";
        return pick(document.body);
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
