// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, autoInit, updateEnds } from "./sortable-list.js";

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
    test("cancelled and disabled controls cannot move, including a click on nested content", () => {
        document.body.innerHTML = markup();
        const list = document.querySelector("ol")!;
        const moved = vi.fn();
        attach(list, { onMove: moved });
        const down = button("Move A down");
        const icon = down.appendChild(document.createElement("span"));
        icon.addEventListener("click", (event) => event.preventDefault(), { once: true });
        icon.click();
        down.disabled = true;
        icon.click();
        expect(moved).not.toHaveBeenCalled();
        expect(order()).toEqual(["A", "B", "C"]);
        down.disabled = false;
        icon.click();
        expect(moved).toHaveBeenCalledExactlyOnceWith({ from: 0, to: 1 });
    });

    test("move events belong to the list's own window and still work in detached documents", () => {
        const frame = document.body.appendChild(document.createElement("iframe"));
        const owner = frame.contentDocument!;
        owner.body.innerHTML = markup();
        const list = owner.querySelector("ol")!;
        attach(list);
        const events: Event[] = [];
        list.addEventListener("move", (event) => events.push(event));
        list.querySelector<HTMLButtonElement>(".sortable-list-item-down")!.click();
        expect(events[0]).toBeInstanceOf(owner.defaultView!.CustomEvent);
        const detached = document.implementation.createHTMLDocument();
        detached.body.innerHTML = markup();
        const other = detached.querySelector("ol")!;
        attach(other);
        other.addEventListener("move", (event) => events.push(event));
        other.querySelector<HTMLButtonElement>(".sortable-list-item-down")!.click();
        expect(events).toHaveLength(2);
    });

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

describe("move to the top and the bottom (P77-T3)", () => {
    const full = (name: string) =>
        `<li class="sortable-list-item">${name} <button type="button" class="sortable-list-item-first">Move ${name} to the top</button><button type="button" class="sortable-list-item-up">Move ${name} up</button><button type="button" class="sortable-list-item-down">Move ${name} down</button><button type="button" class="sortable-list-item-last">Move ${name} to the bottom</button></li>`;
    const four = () =>
        `<ol class="sortable-list">${full("A")}${full("B")}${full("C")}${full("D")}</ol>`;

    test("first and last are aria-disabled at the ends, like up and down", () => {
        document.body.innerHTML = four();
        attach(document.querySelector("ol")!);
        expect(button("Move A to the top").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move A to the bottom").hasAttribute("aria-disabled")).toBe(false);
        expect(button("Move D to the bottom").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move D to the top").hasAttribute("aria-disabled")).toBe(false);
    });

    test("moves an item to the top and to the bottom, keeping the others' order and the pressed button's focus", () => {
        document.body.innerHTML = four();
        const list = document.querySelector("ol")!;
        const moves: string[] = [];
        attach(list, { onMove: (m) => moves.push(`${m.from}>${m.to}`) });
        const top = button("Move C to the top");
        top.focus();
        top.click();
        expect(order()).toEqual(["C", "A", "B", "D"]);
        expect(document.activeElement).toBe(top);
        expect(top.getAttribute("aria-disabled")).toBe("true");
        const bottom = button("Move A to the bottom");
        bottom.focus();
        bottom.click();
        expect(order()).toEqual(["C", "B", "D", "A"]);
        expect(document.activeElement).toBe(bottom);
        expect(bottom.getAttribute("aria-disabled")).toBe("true");
        expect(moves).toEqual(["2>0", "1>3"]);
    });

    test("a first or last button already at its end does nothing, even with aria-disabled removed", () => {
        document.body.innerHTML = four();
        const list = document.querySelector("ol")!;
        const onMove = vi.fn();
        attach(list, { onMove });
        const top = button("Move A to the top");
        top.removeAttribute("aria-disabled");
        top.click();
        const bottom = button("Move D to the bottom");
        bottom.removeAttribute("aria-disabled");
        bottom.click();
        expect(onMove).not.toHaveBeenCalled();
        expect(order()).toEqual(["A", "B", "C", "D"]);
    });
});

describe("autoInit", () => {
    test("wires every list under the root, the document by default", () => {
        document.body.innerHTML = markup() + markup();
        expect(autoInit()).toHaveLength(2);
        expect(autoInit(document.body)).toHaveLength(2);
    });
});
