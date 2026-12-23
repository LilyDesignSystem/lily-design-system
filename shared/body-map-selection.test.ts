// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { clickedRegion, markRegions, restoreRegions, toggleRegion } from "./body-map-selection";

test("only known shapes inside an enabled drawing handle uncancelled clicks", () => {
    const group = document.createElement("fieldset");
    group.dataset.region = "head";
    group.innerHTML =
        '<div><span data-region="head"><i></i><button>Info</button></span><b data-region="unknown"></b></div>';
    const figure = group.querySelector("div")!;
    const ids: string[] = [];
    figure.addEventListener("click", (event) => {
        const id = clickedRegion(event, [{ id: "head" }]);
        if (id) ids.push(id);
    });
    const child = figure.querySelector("i")!;
    figure.click();
    figure.querySelector("button")!.click();
    figure.querySelector("b")!.click();
    child.addEventListener("click", (event) => event.preventDefault(), { once: true });
    child.click();
    group.disabled = true;
    child.click();
    expect(ids).toEqual([]);
    group.disabled = false;
    child.click();
    expect(ids).toEqual(["head"]);
});

test("a region toggles independently and leaves the original choices intact", () => {
    const original = ["a", "b"];
    expect(toggleRegion(original, "a")).toEqual(["b"]);
    expect(toggleRegion(original, "c")).toEqual(["a", "b", "c"]);
    expect(original).toEqual(["a", "b"]);
});

test("restoring a group leaves the drawing and native defaults alone", () => {
    const group = document.createElement("fieldset");
    group.innerHTML =
        '<input type="checkbox" checked><ul class="body-map-regions"><li><input type="checkbox" value="a"><input type="checkbox" value="b" checked></li></ul>';
    restoreRegions(null, []);
    restoreRegions(group, ["a"]);
    const boxes = [...group.querySelectorAll("input")];
    expect(boxes.map((box) => box.checked)).toEqual([true, true, false]);
    expect(boxes.map((box) => box.defaultChecked)).toEqual([true, false, true]);
});

test("all copies of a chosen region stay marked until disposal", async () => {
    const figure = document.createElement("div");
    figure.innerHTML = '<svg><g data-region="a"></g></svg>';
    const stop = markRegions(figure, ["a"]);
    const shape = figure.querySelector("g")!;
    expect(shape.getAttribute("data-selected")).toBe("true");
    const copy = document.createElement("span");
    copy.dataset.region = "a";
    figure.append(copy);
    await Promise.resolve();
    expect(copy.dataset.selected).toBe("true");
    copy.dataset.region = "b";
    await Promise.resolve();
    expect(copy.dataset.selected).toBeUndefined();
    stop();
    copy.dataset.region = "a";
    await Promise.resolve();
    expect(copy.dataset.selected).toBeUndefined();
});

test("an inert document can mark a drawing once without a window", () => {
    const figure = document.implementation.createHTMLDocument().createElement("div");
    figure.innerHTML = '<span data-region="a"></span>';
    const stop = markRegions(figure, ["a"]);
    expect(figure.querySelector("span")?.dataset.selected).toBe("true");
    stop();
});

test("server rendering does not need MutationObserver", () => {
    const figure = document.createElement("div");
    figure.innerHTML = '<span data-region="head"></span>';
    vi.stubGlobal("MutationObserver", undefined);
    try {
        markRegions(figure, ["head"])();
        expect(figure.firstElementChild?.getAttribute("data-selected")).toBe("true");
    } finally {
        vi.unstubAllGlobals();
    }
});

test("a click outside dispatch or from a text node cannot select a region", () => {
    const figure = document.createElement("div");
    figure.innerHTML = '<span data-region="arm">Arm</span>';
    const regions = [{ id: "arm" }];
    const event = new MouseEvent("click", { bubbles: true });
    expect(clickedRegion(event, regions)).toBeUndefined();
    figure.addEventListener("click", (click) =>
        expect(clickedRegion(click, regions)).toBeUndefined(),
    );
    figure.querySelector("span")!.firstChild!.dispatchEvent(event);
    expect(clickedRegion(event, regions)).toBeUndefined();
});
