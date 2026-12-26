// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { checkPage, findUnnamed } from "./page-check.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

test("follow label references and image alternatives, skipping invisible text and markup", () => {
    document.body.innerHTML = `
        <button aria-labelledby="missing title"></button><span id="title">Title</span>
        <button title="Help"></button><button aria-label="Next"></button>
        <label>Search <input></label><button><span aria-label="Menu"></span></button>
        <button><img alt="OK"></button><button><svg><title>Close</title></svg></button>
        <button><svg aria-label="Open"></svg></button>
        <button id="empty"><!--x--><span aria-hidden="true">X</span><style></style><img><svg></svg></button>
        <div inert><button></button></div><div aria-hidden="true"><button></button></div>
        <div role="listbox" id="list">Options</div>`;
    expect(findUnnamed().map((el) => el.id)).toEqual(["empty", "list"]);
});

test("warn for unnamed controls only within the supplied scope and honour the opt-out", () => {
    document.body.innerHTML = `<button></button><form><input type="image" alt="Find"><input type="submit">
        <input type="button" value="Run"><input type="image"><input type="button"></form>`;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(checkPage(document.forms[0])).toBe(2);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[0][0]).toContain('<input type="image">');
    vi.stubGlobal("lilyWarnings", false);
    expect(checkPage()).toBe(0);
    expect(warn).toHaveBeenCalledTimes(2);
});
