import { afterEach, describe, expect, test } from "vitest";

import { SortableListItem } from "./sortable-list-item.js";

if (!customElements.get("lily-sortable-list-item")) {
    customElements.define("lily-sortable-list-item", SortableListItem);
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("SortableListItem", () => {
    test("becomes an li with its content and two named move buttons", () => {
        document.body.innerHTML = `<ul><lily-sortable-list-item class="extra" data-x="1" move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</lily-sortable-list-item></ul>`;
        const li = document.querySelector("ul > li")!;
        expect(li.className).toBe("sortable-list-item extra");
        expect(li.getAttribute("data-x")).toBe("1");
        expect(li.firstChild!.textContent).toBe("Milk");
        const [up, down] = li.querySelectorAll("button");
        expect(up.className).toBe("sortable-list-item-up");
        expect(up.getAttribute("aria-label")).toBe("Move Milk up");
        expect(down.textContent).toBe("Move Milk down");
    });

    test("without labels the buttons have empty names", () => {
        document.body.innerHTML =
            "<ul><lily-sortable-list-item>Milk</lily-sortable-list-item></ul>";
        expect(document.querySelector("button")!.getAttribute("aria-label")).toBe("");
    });

    test("a disconnected element does nothing", () => {
        const el = document.createElement("lily-sortable-list-item") as SortableListItem;
        el.connectedCallback();
        expect(el.isConnected).toBe(false);
    });
});
