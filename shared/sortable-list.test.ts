// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, autoInit, updateEnds } from "./sortable-list";

const item = (name: string) =>
    `<li class="sortable-list-item">${name} <button type="button" class="sortable-list-item-up">Move ${name} up</button><button type="button" class="sortable-list-item-down">Move ${name} down</button></li>`;
const markup = () =>
    `<ol class="sortable-list" aria-label="Order">${item("A")}${item("B")}${item("C")}</ol>`;

const order = () =>
    Array.from(document.querySelectorAll("li"), (li) => li.firstChild!.textContent!.trim());
const button = (name: string) =>
    Array.from(document.querySelectorAll("button")).find((b) => b.textContent === name)!;

afterEach(() => {
    document.body.innerHTML = "";
});

describe("attach", () => {
    test("marks the ends aria-disabled", () => {
        document.body.innerHTML = markup();
        attach(document.querySelector("ol")!);
        expect(button("Move A up").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move A down").hasAttribute("aria-disabled")).toBe(false);
        expect(button("Move C down").getAttribute("aria-disabled")).toBe("true");
    });

    test("moves an item up and down, keeping focus, updating the ends, reporting then dispatching", () => {
        document.body.innerHTML = markup();
        const list = document.querySelector("ol")!;
        const log: string[] = [];
        attach(list, { onMove: (m) => log.push(`onMove ${m.from}>${m.to}`) });
        list.addEventListener("move", (e) =>
            log.push(`move ${(e as CustomEvent).detail.from}>${(e as CustomEvent).detail.to}`),
        );
        const down = button("Move A down");
        down.focus();
        down.click();
        expect(order()).toEqual(["B", "A", "C"]);
        expect(document.activeElement).toBe(down);
        button("Move C up").click();
        expect(order()).toEqual(["B", "C", "A"]);
        expect(button("Move A down").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move B up").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move C up").hasAttribute("aria-disabled")).toBe(false);
        expect(log).toEqual(["onMove 0>1", "move 0>1", "onMove 2>1", "move 2>1"]);
    });

    test("an aria-disabled button, another button, a nested list and a missing neighbour do nothing", () => {
        document.body.innerHTML = markup() + '<button id="out">x</button>';
        const list = document.querySelector("ol")!;
        const onMove = vi.fn();
        const wired = attach(list, { onMove });
        button("Move A up").click();
        list.querySelector("li")!.insertAdjacentHTML(
            "beforeend",
            '<button type="button">Other</button>',
        );
        button("Other").click();
        list.click();
        document.getElementById("out")!.click();
        const nested = document.createElement("div");
        nested.innerHTML = '<button type="button" class="sortable-list-item-down">Stray</button>';
        list.append(nested);
        button("Stray").click();
        const last = button("Move C down");
        last.removeAttribute("aria-disabled");
        last.click();
        const orphan = document.createElement("button");
        orphan.className = "sortable-list-item-up";
        list.append(orphan);
        orphan.click();
        expect(onMove).not.toHaveBeenCalled();
        wired.dispose();
        button("Move B down").click();
        expect(onMove).not.toHaveBeenCalled();
        expect(order()).toEqual(["A", "B", "C"]);
    });

    test("updateEnds skips items without buttons", () => {
        document.body.innerHTML = '<ol class="sortable-list"><li>bare</li></ol>';
        expect(() => updateEnds(document.querySelector("ol")!)).not.toThrow();
    });
});

describe("autoInit", () => {
    test("wires every list under the root, the document by default", () => {
        document.body.innerHTML = markup() + markup();
        expect(autoInit()).toHaveLength(2);
        expect(autoInit(document.body)).toHaveLength(2);
    });
});
