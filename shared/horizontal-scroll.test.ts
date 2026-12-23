// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { scrollHorizontal } from "./horizontal-scroll";
afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});
function setup(animated = true) {
    const region = document.body.appendChild(document.createElement("div"));
    const by = vi.fn(),
        to = vi.fn();
    Object.assign(region, { scrollBy: by, scrollTo: to });
    Object.defineProperty(region, "scrollWidth", { value: 320 });
    region.addEventListener("keydown", (event) => scrollHorizontal(region, event, 40, animated));
    const press = (key: string, options: KeyboardEventInit = {}) =>
        !region.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }),
        );
    return { region, by, to, press };
}
test("Home and End follow live direction while arrows move by the requested distance", () => {
    const { region, press, by, to } = setup();
    expect(press("Home")).toBe(true);
    press("End");
    region.style.direction = "rtl";
    press("End");
    press("ArrowLeft");
    press("ArrowRight");
    expect(to.mock.calls.map(([o]) => o.left)).toEqual([0, 320, -320]);
    expect(by.mock.calls.map(([o]) => o.left)).toEqual([-40, 40]);
});
test("reduced motion uses instant scrolling for a preference changed after mount", () => {
    const { press, by } = setup();
    vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
    }));
    press("ArrowRight");
    expect(by).toHaveBeenCalledWith({ left: 40, behavior: "instant" });
});
test("immediate scrolling preserves child keys, composition and shortcuts", () => {
    const { region, press } = setup(false);
    region.scrollLeft = 20;
    for (const options of [
        { isComposing: true },
        { keyCode: 229 },
        { ctrlKey: true },
        { altKey: true },
        { metaKey: true },
    ])
        expect(press("ArrowLeft", options)).toBe(false);
    expect(press("Tab")).toBe(false);
    region
        .appendChild(document.createElement("input"))
        .dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(region.scrollLeft).toBe(20);
    press("ArrowRight");
    expect(region.scrollLeft).toBe(60);
    press("Home");
    expect(region.scrollLeft).toBe(0);
});
