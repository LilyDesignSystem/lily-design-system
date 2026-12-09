import { afterEach, describe, expect, test, vi } from "vitest";

import { SortableList } from "./sortable-list.js";
import { SortableListItem } from "./sortable-list-item.js";

if (!customElements.get("lily-sortable-list-item")) {
    customElements.define("lily-sortable-list-item", SortableListItem);
}
if (!customElements.get("lily-sortable-list")) {
    customElements.define("lily-sortable-list", SortableList);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const item = (name: string) =>
    `<lily-sortable-list-item move-up-label="Move ${name} up" move-down-label="Move ${name} down">${name}</lily-sortable-list-item>`;

function make() {
    document.body.innerHTML = `<lily-sortable-list class="extra" label="Priorities" data-x="1">${item("Milk")}${item("Eggs")}${item("Bread")}</lily-sortable-list>`;
    const host = document.querySelector<SortableList>("lily-sortable-list")!;
    const button = (name: string) =>
        [...document.querySelectorAll("button")].find((b) => b.textContent === name)!;
    const order = () =>
        [...document.querySelectorAll("li")].map((li) => li.firstChild!.textContent);
    return { host, button, order, ol: host.querySelector("ol")! };
}

describe("SortableList", () => {
    test("renders a named ordered list of items with two named buttons, the ends aria-disabled", async () => {
        const { ol, button } = make();
        expect(ol.className).toBe("sortable-list extra");
        expect(ol.getAttribute("aria-label")).toBe("Priorities");
        expect(ol.getAttribute("data-x")).toBe("1");
        expect(ol.querySelectorAll(":scope > li.sortable-list-item")).toHaveLength(3);
        await vi.waitFor(() =>
            expect(button("Move Milk up").getAttribute("aria-disabled")).toBe("true"),
        );
        expect(button("Move Bread down").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Eggs up").hasAttribute("aria-disabled")).toBe(false);
    });

    test("a move button moves its item, keeps focus and reports", async () => {
        const { host, button, order } = make();
        const log: string[] = [];
        host.onMove = (m) => log.push(`onMove ${m.from}>${m.to}`);
        host.addEventListener("move", (e) =>
            log.push(`move ${(e as CustomEvent).detail.from}>${(e as CustomEvent).detail.to}`),
        );
        await vi.waitFor(() =>
            expect(button("Move Milk up").getAttribute("aria-disabled")).toBe("true"),
        );
        const down = button("Move Milk down");
        down.focus();
        down.click();
        expect(order()).toEqual(["Eggs", "Milk", "Bread"]);
        expect(document.activeElement).toBe(down);
        expect(log).toEqual(["onMove 0>1", "move 0>1"]);
    });

    test("attribute changes follow; reconnecting keeps one list; disconnecting stops it", () => {
        const { host, ol, button } = make();
        host.setAttribute("label", "Order");
        host.setAttribute("class", "other");
        expect(ol.getAttribute("aria-label")).toBe("Order");
        expect(ol.className).toBe("sortable-list other");
        document.body.append(host);
        expect(host.querySelectorAll("ol")).toHaveLength(1);
        const down = button("Move Milk down");
        host.remove();
        down.click();
        expect([...ol.querySelectorAll("li")].map((li) => li.firstChild!.textContent)).toEqual([
            "Milk",
            "Eggs",
            "Bread",
        ]);
    });

    test("an attribute change before connecting does nothing", () => {
        const host = document.createElement("lily-sortable-list");
        expect(() => host.setAttribute("label", "Early")).not.toThrow();
    });
});
