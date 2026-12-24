// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { afterFieldReset, afterFormReset, followReset, formOwner } from "./after-form-reset";

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

test("restore reads the browser's reset value once, even when a later attempt is canceled", async () => {
    const form = document.createElement("form");
    const field = document.createElement("input");
    field.defaultValue = "start";
    field.value = "edited";
    form.append(field);
    const restore = vi.fn(() => field.value);
    const detach = afterFormReset(form, restore);
    form.reset();
    form.reset();
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(restore).not.toHaveBeenCalled();
    await vi.runOnlyPendingTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    expect(restore).toHaveReturnedWith("start");
    detach();
});

test("late cancellation, bubbled reset events and teardown suppress pending work", async () => {
    const form = document.createElement("form");
    const child = document.createElement("div");
    form.append(child);
    const restore = vi.fn();
    const detach = afterFormReset(form, restore);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    child.dispatchEvent(new Event("reset", { bubbles: true }));
    await vi.runOnlyPendingTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    form.reset();
    detach();
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(restore).not.toHaveBeenCalled();
});

test("reparenting discards only the old owner's pending reset", async () => {
    const first = document.createElement("form");
    const second = document.createElement("form");
    const restore = vi.fn();
    const follow = followReset(restore);
    follow(first);
    first.reset();
    follow(second);
    first.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    second.reset();
    follow(second);
    await vi.runOnlyPendingTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    follow(null);
    second.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
});

test("native and composite controls resolve their form within the same tree", () => {
    document.body.innerHTML = '<form id="order"></form><div></div>';
    const root = document.querySelector("div")!.attachShadow({ mode: "open" });
    root.innerHTML =
        '<form id="order"></form><form id="other"><input form="order"><span></span></form>';
    const order = root.getElementById("order") as HTMLFormElement;
    const custom = root.querySelector("span")!;
    expect(formOwner(root.querySelector("input"), "other")).toBe(order);
    expect(formOwner(custom, "order")).toBe(order);
    expect(formOwner(custom)).toBe(root.getElementById("other"));
    order.remove();
    expect(formOwner(custom, "order")).toBeNull();
});

test("an unmounted control has no owner even when the target form is present", () => {
    document.body.innerHTML = '<form id="order"></form>';
    expect(formOwner(undefined, "order")).toBeNull();
    expect(formOwner(null)).toBeNull();
});

test("a fresh edit supersedes pending resets for its own field only", async () => {
    const form = document.createElement("form");
    const input = document.createElement("input");
    const sibling = document.createElement("input");
    form.append(input, sibling);
    const restore = vi.fn(),
        other = vi.fn();
    const stop = afterFormReset(form, restore, input);
    const stopOther = afterFormReset(form, other, sibling);
    form.reset();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.runAllTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    expect(other).toHaveBeenCalledOnce();
    form.reset();
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    stop();
    stopOther();
});

test("a replacement in the same form gets its own pending edit listener", async () => {
    const form = document.createElement("form");
    const first = document.createElement("input");
    const second = document.createElement("input");
    form.append(first, second);
    const restore = vi.fn();
    const follow = followReset(restore);
    follow(form, first);
    form.reset();
    follow(form, second);
    await vi.runAllTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    form.reset();
    follow(form, second);
    first.dispatchEvent(new Event("input"));
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    form.reset();
    second.dispatchEvent(new Event("input"));
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    follow(null);
});

test("a control can take a completed reset once before applying a new interaction", async () => {
    const form = document.createElement("form");
    const restore = vi.fn();
    const follow = followReset(restore);
    expect(follow.takeReset()).toBe(false);
    follow(form);
    form.reset();
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(follow.takeReset()).toBe(true);
    expect(follow.takeReset()).toBe(false);
    await vi.runAllTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    form.reset();
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    follow(null);
});

test("a reset still in dispatch can be cancelled after a control checks for a completed one", async () => {
    const form = document.createElement("form");
    const restore = vi.fn();
    const stop = afterFormReset(form, restore);
    const results: boolean[] = [];
    form.addEventListener("reset", (event) => {
        results.push(stop.takeReset());
        event.preventDefault();
    });
    form.reset();
    expect(results).toEqual([false]);
    await vi.runAllTimersAsync();
    expect(restore).not.toHaveBeenCalled();
    stop();
});

test.each(['<input type="hidden" form="a">', '<select form="a"></select>'])(
    "%s follows its live owner in a shadow tree and discards stale work",
    async (markup) => {
        const root = document.body
            .appendChild(document.createElement("div"))
            .attachShadow({ mode: "open" });
        root.innerHTML = '<form id="a"></form><form id="b"></form>' + markup;
        const [a, b] = root.querySelectorAll("form");
        const field = root.querySelector<HTMLInputElement | HTMLSelectElement>("input,select")!;
        const restore = vi.fn();
        const stop = afterFieldReset(field, restore);
        a.reset();
        field.setAttribute("form", "b");
        await vi.runAllTimersAsync();
        a.reset();
        await vi.runAllTimersAsync();
        expect(restore).not.toHaveBeenCalled();
        b.reset();
        await vi.runAllTimersAsync();
        expect(restore).toHaveBeenCalledOnce();
        b.reset();
        stop();
        expect(stop.takeReset()).toBe(false);
        await vi.runAllTimersAsync();
        expect(restore).toHaveBeenCalledOnce();
    },
);

test("edits during dispatch precede the native reset, edits after it win", async () => {
    const form = document.createElement("form");
    const input = document.createElement("input");
    form.append(input);
    const restore = vi.fn();
    const stop = afterFormReset(form, restore, input);
    form.addEventListener("reset", () => input.dispatchEvent(new Event("input")));
    form.reset();
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    form.reset();
    input.dispatchEvent(new Event("input"));
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
    stop();
});

test("flush restores a completed reset exactly once and respects cancellation, edits and teardown", async () => {
    const form = document.createElement("form");
    const input = form.appendChild(document.createElement("input"));
    const restore = vi.fn();
    const follow = followReset(restore);
    follow(form, input);
    const { flush } = follow.takeReset;
    form.addEventListener("reset", () => expect(flush()).toBe(false));
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(flush()).toBe(false);
    form.reset();
    expect(flush()).toBe(true);
    expect(flush()).toBe(false);
    form.reset();
    input.dispatchEvent(new Event("input"));
    expect(flush()).toBe(false);
    form.reset();
    follow(null);
    expect(flush()).toBe(false);
    await vi.runAllTimersAsync();
    expect(restore).toHaveBeenCalledOnce();
});
