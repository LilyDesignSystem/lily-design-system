// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";
import {
    chooseRadio,
    radioGroupName,
    enterCell,
    leaveCell,
    markEntered,
    normaliseWidgets,
    widgetsIn,
} from "./data-grid-cells";

const grid = () => {
    document.body.innerHTML = `
        <table><thead class="data-table-head"><tr><th data-row="-1" data-col="0"><button>sort</button></th></tr></thead>
        <tbody class="data-table-body"><tr>
            <td data-row="0" data-col="0"><a href="#a">link</a><span data-grid-own><button>own</button></span><input></td>
            <td data-row="0" data-col="1">text</td>
        </tr></tbody></table>`;
    const [head, first, second] = Array.from(document.querySelectorAll("[data-row]"));
    return { head, first, second, root: document.querySelector("table")! };
};
const tabs = (cell: Element) => widgetsIn(cell).map((w) => w.getAttribute("tabindex"));

afterEach(() => (document.body.innerHTML = ""));

describe("data grid cell widgets", () => {
    test("the grid's own controls are not widgets", () => {
        const { first } = grid();
        expect(widgetsIn(first).map((w) => w.tagName)).toEqual(["A", "INPUT"]);
    });
    test("body widgets leave the tab order; the head and the grid's own controls are untouched", () => {
        const { root, head, first } = grid();
        normaliseWidgets(root);
        expect(tabs(first)).toEqual(["-1", "-1"]);
        expect(head.querySelector("button")!.getAttribute("tabindex")).toBeNull();
        expect(first.querySelector("[data-grid-own] button")!.getAttribute("tabindex")).toBeNull();
    });
    test("an entered cell keeps its widgets as tab stops through a normalise", () => {
        const { root, first } = grid();
        markEntered(first);
        normaliseWidgets(root);
        expect(tabs(first)).toEqual(["0", "0"]);
    });
    test("entering focuses the first widget; a cell with none is not entered", () => {
        const { first, second } = grid();
        expect(enterCell(first)).toBe(true);
        expect(document.activeElement).toBe(first.querySelector("a"));
        expect(first.getAttribute("data-grid-entered")).toBe("true");
        expect(enterCell(second)).toBe(false);
        expect(second.getAttribute("data-grid-entered")).toBeNull();
    });
    test("a widget that cannot take focus is passed over; a cell with no other is not entered (P98-T10)", () => {
        const { first, second } = grid();
        first.innerHTML =
            '<button disabled>Archive</button><input type="hidden"><a href="#b">Open</a>';
        expect(enterCell(first)).toBe(true);
        expect(document.activeElement).toBe(first.querySelector("a"));
        second.innerHTML = '<button disabled>Archive</button><input type="hidden">';
        expect(enterCell(second)).toBe(false);
        expect(second.getAttribute("data-grid-entered")).toBeNull();
        expect(tabs(second)).toEqual(["-1", "-1"]);
        expect(document.activeElement).toBe(first.querySelector("a"));
    });
    test("leaving restores -1, and does nothing to a cell that was not entered", () => {
        const { first } = grid();
        leaveCell(first);
        expect(tabs(first)).toEqual([null, null]);
        markEntered(first);
        leaveCell(first);
        expect(first.getAttribute("data-grid-entered")).toBeNull();
        expect(tabs(first)).toEqual(["-1", "-1"]);
    });
});

describe("native radio cells", () => {
    function radios() {
        const { first } = grid();
        first.innerHTML =
            '<fieldset class="data-grid-radio-group"><input type="radio" name="p" value="a"><input type="radio" name="p" value="b" checked></fieldset>';
        const [a, b] = first.querySelectorAll<HTMLInputElement>("input");
        return { first, a, b };
    }
    test("hyphen and percent sequences cannot merge groups", () => {
        const names = [
            ["a-b", "c"],
            ["a", "b-c"],
            ["a%2Db", "c"],
        ].map(([row, col]) => radioGroupName("grid", row, col));
        expect(new Set(names).size).toBe(3);
        expect(radioGroupName("other", "a", "b-c")).not.toBe(names[1]);
    });
    test("entry prefers the checked enabled option", () => {
        const { first, a, b } = radios();
        expect(enterCell(first)).toBe(true);
        expect(document.activeElement).toBe(b);
        b.disabled = true;
        expect(enterCell(first)).toBe(true);
        expect(document.activeElement).toBe(a);
    });
    test("falls back when the browser refuses to focus a checked option", () => {
        const { first, a, b } = radios();
        b.focus = () => {};
        expect(enterCell(first)).toBe(true);
        expect(document.activeElement).toBe(a);
    });
    test("ignore detached, unchecked or disabled inputs and roll back refusals", () => {
        const { first, a, b } = radios();
        const unexpected = () => {
            throw Error("stale change");
        };
        chooseRadio(a, "b", unexpected);
        b.disabled = true;
        chooseRadio(b, "a", unexpected);
        b.disabled = false;
        chooseRadio(b, "a", () => false);
        expect(a.checked).toBe(true);
        chooseRadio(a, null, () => false);
        expect(a.checked).toBe(false);
        b.checked = true;
        chooseRadio(b, "a", () => true);
        expect(b.checked).toBe(true);
        first.remove();
        chooseRadio(b, "a", unexpected);
    });
});
