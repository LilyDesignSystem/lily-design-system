// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { reportMove, restoreMoveFocus } from "./sortable-focus.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

function row(root: HTMLElement | ShadowRoot = document.body) {
    const button = root.appendChild(document.createElement("button"));
    const field = root.appendChild(document.createElement("input"));
    button.focus();
    return { button, field };
}

test("restores a dropped button after a deferred render including an aria-disabled end", async () => {
    vi.useFakeTimers();
    const { button } = row();
    reportMove(button, () => {
        setTimeout(() => {
            button.setAttribute("aria-disabled", "true");
            button.remove();
            document.body.append(button);
        }, 0);
    });
    await Promise.resolve();
    vi.runAllTimers();
    expect(document.activeElement).toBe(button);
});

test("lays a moved button out at once, whether or not it kept focus, so the next key reaches it", () => {
    const { button, field } = row();
    const laidOut = vi.spyOn(button, "getClientRects");
    expect(restoreMoveFocus(button)).toBe(true);
    button.blur();
    expect(restoreMoveFocus(button)).toBe(true);
    expect(laidOut).toHaveBeenCalledTimes(2);
    field.focus();
    expect(restoreMoveFocus(button)).toBe(false);
    expect(laidOut).toHaveBeenCalledTimes(2);
});

test("a new activation supersedes queued checks even when both buttons lose focus", async () => {
    vi.useFakeTimers();
    const { button } = row();
    reportMove(button);
    await Promise.resolve();
    const other = row().button;
    reportMove(other, () => other.blur());
    await Promise.resolve();
    vi.runAllTimers();
    expect(document.activeElement).toBe(other);
});

test("a shadow tree and its document both keep intentional focus changes", async () => {
    vi.useFakeTimers();
    const root = document.body
        .appendChild(document.createElement("div"))
        .attachShadow({ mode: "open" });
    const { button, field } = row(root);
    reportMove(button, () => field.focus());
    await Promise.resolve();
    expect(root.activeElement).toBe(field);
    expect(vi.getTimerCount()).toBe(0);
    button.focus();
    reportMove(button);
    await Promise.resolve();
    const outside = document.body.appendChild(document.createElement("input"));
    outside.focus();
    vi.runAllTimers();
    expect(document.activeElement).toBe(outside);
    outside.blur();
    expect(restoreMoveFocus(button)).toBe(true);
    expect(root.activeElement).toBe(button);
});

test("an iframe restores its own button even when the outer document has a different active element", async () => {
    vi.useFakeTimers();
    const frame = document.body.appendChild(document.createElement("iframe"));
    const owner = frame.contentDocument!;
    const { button, field } = row(owner.body);
    field.focus();
    reportMove(button);
    await Promise.resolve();
    expect(owner.activeElement).toBe(button);
    field.focus();
    vi.runAllTimers();
    expect(owner.activeElement).toBe(field);
});

test("a removed, hidden, disabled or reparented button does not take focus", async () => {
    const { button } = row();
    expect(restoreMoveFocus(null)).toBe(false);
    button.disabled = true;
    expect(restoreMoveFocus(button)).toBe(false);
    button.disabled = false;
    button.hidden = true;
    expect(restoreMoveFocus(button)).toBe(false);
    button.hidden = false;
    button.remove();
    expect(restoreMoveFocus(button)).toBe(false);
    document.body.append(button);
    const root = document.body
        .appendChild(document.createElement("div"))
        .attachShadow({ mode: "open" });
    reportMove(button, () => root.append(button));
    await Promise.resolve();
    expect(root.activeElement).toBeNull();
});
