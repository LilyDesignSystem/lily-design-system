// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { startScrollspy, contentsLinkId } from "./contents-nav-spy";
let stop: (() => void) | undefined;
afterEach(() => {
    stop?.();
    stop = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.replaceChildren();
    history.replaceState(null, "", location.pathname);
});
function setup() {
    document.body.innerHTML =
        '<main><nav><ul><li><a href="#first" aria-current="page">First</a><ul><li><a href="#last"><span>Last</span></a></li></ul></li></ul><a href="#">Top</a><a href="#absent">Missing</a></nav><section id="first"></section><section id="last"></section></main>';
    const root = document.querySelector("main")!;
    const nav = document.querySelector("nav")!;
    const [first, last] = nav.querySelectorAll("a");
    const target = document.getElementById("last")!;
    const ancestor = nav.querySelector("li")!;
    const onChange = vi.fn();
    Object.defineProperty(root, "scrollHeight", { value: 1000 });
    Object.defineProperty(root, "clientHeight", { value: 100 });
    root.getBoundingClientRect = () => new DOMRect(0, 20, 300, 100);
    target.getBoundingClientRect = () => new DOMRect(0, 250 - root.scrollTop, 300, 50);
    return { root, nav, first, last, target, ancestor, onChange };
}
function click(a: Element, init: MouseEventInit = {}) {
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...init });
    // Prevent jsdom navigation after the controller has observed the click.
    document.addEventListener("click", (e) => e.preventDefault(), { once: true });
    a.dispatchEvent(event);
}
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

test("the click stays current through unrelated edits, then releases when its destination changes", async () => {
    const { root, nav, first, last, ancestor, onChange } = setup();
    stop = startScrollspy(nav, { root, onChange, current: "location" });
    expect(first.getAttribute("aria-current")).toBe("location");
    click(last.firstElementChild!);
    expect(last.getAttribute("aria-current")).toBe("location");
    expect(ancestor.hasAttribute("data-descendant-active")).toBe(true);
    root.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("hashchange"));
    nav.append(document.createElement("span"));
    await frame();
    expect(last.hasAttribute("data-active")).toBe(true);
    expect(onChange.mock.calls).toEqual([["first"], ["last"]]);
    last.href = "#missing";
    await Promise.resolve();
    expect(first.hasAttribute("data-active")).toBe(true);
    expect(last.hasAttribute("aria-current")).toBe(false);
    expect(ancestor.hasAttribute("data-descendant-active")).toBe(false);
    stop();
    expect(first.getAttribute("aria-current")).toBe("page");
    expect(first.hasAttribute("data-active")).toBe(false);
});

test("an anchor or section removed during scrolling releases its mark", async () => {
    const { root, nav, last, target, first } = setup();
    stop = startScrollspy(nav, { root });
    click(last);
    last.remove();
    await Promise.resolve();
    expect(last.hasAttribute("data-active")).toBe(false);
    nav.append(last);
    await Promise.resolve();
    click(last);
    target.remove();
    nav.append("updated");
    await Promise.resolve();
    expect(first.hasAttribute("data-active")).toBe(true);
    first.remove();
    await Promise.resolve();
    expect(first.getAttribute("aria-current")).toBe("page");
});

test("only ordinary in-page clicks hold the mark", () => {
    const { root, nav, first, last } = setup();
    stop = startScrollspy(nav, { root });
    last.addEventListener("click", (e) => e.preventDefault(), { once: true });
    click(last);
    for (const init of [
        { button: 1 },
        { ctrlKey: true },
        { metaKey: true },
        { altKey: true },
        { shiftKey: true },
    ])
        click(last, init);
    last.download = "page";
    click(last);
    last.removeAttribute("download");
    last.target = "_blank";
    click(last);
    click(nav);
    click(nav.querySelector('[href="#absent"]')!);
    expect(first.hasAttribute("data-active")).toBe(true);
    last.target = "_self";
    click(last);
    expect(last.hasAttribute("data-active")).toBe(true);
});

test("a malformed fragment can still refer to an existing section and clears on hash change", () => {
    const { root, nav, last, target, first } = setup();
    target.id = "100%";
    last.href = "#100%";
    history.replaceState(null, "", "#100%");
    stop = startScrollspy(nav, { root });
    expect(last.hasAttribute("data-active")).toBe(true);
    history.replaceState(null, "", "#absent");
    window.dispatchEvent(new Event("hashchange"));
    expect(first.hasAttribute("data-active")).toBe(true);
    expect(contentsLinkId(document.createElement("a"))).toBe("");
});

test("a scroller uses relative offsets and the last short section at the bottom", async () => {
    const { root, nav, last, first, onChange } = setup();
    stop = startScrollspy(nav, { root, onChange, offset: 30 });
    root.scrollTop = 200;
    root.dispatchEvent(new Event("scroll"));
    root.dispatchEvent(new Event("scroll"));
    await frame();
    expect(last.hasAttribute("data-active")).toBe(true);
    root.scrollTop = 0;
    root.dispatchEvent(new Event("scrollend"));
    expect(first.hasAttribute("data-active")).toBe(true);
    root.scrollTop = 900;
    root.dispatchEvent(new Event("scrollend"));
    root.dispatchEvent(new Event("scrollend"));
    expect(onChange.mock.calls).toEqual([["first"], ["last"], ["first"], ["last"]]);
});
test("a document without a window is safe to mount and dispose", () => {
    const doc = document.implementation.createHTMLDocument();
    startScrollspy(doc.createElement("nav"))();
});

test("without an observer, a resize picks up new links and unmount cancels queued work", async () => {
    const { nav } = setup();
    vi.stubGlobal("MutationObserver", undefined);
    stop = startScrollspy(nav);
    nav.innerHTML = '<a href="#last">Replacement</a>';
    window.dispatchEvent(new Event("resize"));
    await frame();
    expect(nav.querySelector("a")!.hasAttribute("data-active")).toBe(true);
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    window.dispatchEvent(new Event("resize"));
    stop();
    expect(cancel).toHaveBeenCalledOnce();
});

test("a detached navigation can find a section in its owner document", () => {
    const { nav, root, first } = setup();
    nav.remove();
    stop = startScrollspy(nav, { root });
    expect(first.hasAttribute("data-active")).toBe(true);
});

test("server rendering leaves authored attributes alone when the document has no layout API", () => {
    const { nav, first, onChange } = setup();
    Object.defineProperty(nav, "getBoundingClientRect", { value: undefined });
    stop = startScrollspy(nav, { onChange });
    expect(first.getAttribute("aria-current")).toBe("page");
    expect(first.hasAttribute("data-active")).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
});
