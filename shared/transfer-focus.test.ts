// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { attachTransferFocus } from "./transfer-focus";

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

function mount(parent: HTMLElement | ShadowRoot = document.body) {
    const root = parent.appendChild(document.createElement("div"));
    root.className = "transfer-list";
    root.innerHTML = `
        <section class="transfer-list-source"><input></section>
        <button data-transfer-to="target"><span>→</span></button>
        <section class="transfer-list-target">
            <button>Filter</button>
            <div role="listbox" tabindex="0"></div>
        </section>`;
    const button = root.querySelector("button")!;
    const icon = button.querySelector("span")!;
    const target = root.querySelector<HTMLElement>(".transfer-list-target")!;
    const list = target.querySelector<HTMLElement>('[role="listbox"]')!;
    const detach = attachTransferFocus(root);
    return { root, button, icon, target, list, detach };
}

test("the original click path survives synchronous removal of a move button", () => {
    const { button, icon, list, detach } = mount();
    button.focus();
    button.addEventListener("click", () => button.remove());
    icon.click();
    vi.runAllTimers();
    expect(document.activeElement).toBe(list);
    detach();
});

test("a text click in a shadow tree falls back when its listbox cannot take focus", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const shadow = host.attachShadow({ mode: "open" });
    const { button, icon, target, list, detach } = mount(shadow);
    list.removeAttribute("tabindex");
    button.addEventListener("click", () => button.remove());
    icon.firstChild!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    vi.runAllTimers();
    expect(shadow.activeElement).toBe(target.querySelector("button"));
    expect(document.activeElement).toBe(host);
    detach();
});

test("focus skips hidden listboxes, disabled controls and nested transfer lists", () => {
    const { button, target, list, detach } = mount();
    list.hidden = true;
    target.querySelector("button")!.disabled = true;
    const nested = mount(target);
    const fallback = target.appendChild(document.createElement("textarea"));
    button.focus();
    button.click();
    button.setAttribute("aria-disabled", "true");
    vi.runAllTimers();
    expect(document.activeElement).toBe(fallback);
    nested.detach();
    detach();
});

test("a listbox may delegate focus to an option before the fallback runs", () => {
    const { button, list, detach } = mount();
    const option = list.appendChild(document.createElement("div"));
    option.setAttribute("role", "option");
    option.tabIndex = -1;
    list.addEventListener("focus", () => option.focus());
    button.focus();
    button.click();
    button.disabled = true;
    vi.runAllTimers();
    expect(document.activeElement).toBe(option);
    detach();
});

test("a nested move cannot redirect focus to its parent's destination", () => {
    const outer = mount();
    const inner = mount(outer.target);
    inner.button.focus();
    inner.button.addEventListener("click", () => inner.button.remove());
    inner.icon.click();
    inner.detach();
    vi.runAllTimers();
    expect(document.activeElement).toBe(document.body);
    outer.detach();
});

test("a newer move replaces pending focus work, and outside focus takes priority", () => {
    const { root, button, detach } = mount();
    const source = root.querySelector("input")!;
    button.focus();
    button.click();
    button.dataset.transferTo = "source";
    button.click();
    button.hidden = true;
    vi.runAllTimers();
    expect(document.activeElement).toBe(source);
    button.hidden = false;
    button.focus();
    button.click();
    button.remove();
    const outside = document.body.appendChild(document.createElement("button"));
    outside.focus();
    vi.runAllTimers();
    expect(document.activeElement).toBe(outside);
    detach();
});

test("a live move button keeps focus and unrelated clicks schedule nothing", () => {
    const { button, list, detach } = mount();
    button.focus();
    button.click();
    vi.runAllTimers();
    expect(document.activeElement).toBe(button);
    list.click();
    button.dataset.transferTo = "unknown";
    button.click();
    expect(vi.getTimerCount()).toBe(0);
    detach();
});

test("a removed destination and a detached list leave focus alone", () => {
    const { root, button, target, detach } = mount();
    button.click();
    button.disabled = true;
    target.remove();
    vi.runAllTimers();
    expect(document.activeElement).toBe(document.body);
    root.appendChild(target);
    button.disabled = false;
    button.click();
    root.remove();
    vi.runAllTimers();
    expect(document.activeElement).toBe(document.body);
    detach();
});
