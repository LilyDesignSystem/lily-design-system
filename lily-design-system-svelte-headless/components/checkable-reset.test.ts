import { fireEvent, render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { afterEach, expect, test, vi } from "vitest";

import AccordionCheckbox from "./AccordionCheckbox/AccordionCheckbox.svelte";
import CheckListHarness from "./CheckListItem/CheckListItemHarness.test.svelte";
import TaskListItem from "./TaskListItem/TaskListItem.svelte";

const children = createRawSnippet(() => ({
    render: () => '<button type="button">Details</button>',
}));

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

test("closing a panel with focus inside returns focus to its checkbox", async () => {
    const { rerender } = render(AccordionCheckbox, {
        props: { label: "Show", checked: true, children },
    });
    screen.getByRole("button").focus();
    await rerender({ checked: false });
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("checkbox"));
});

function shadowForm() {
    vi.useFakeTimers();
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const form = document.createElement("form");
    shadow.append(form);
    return form;
}

test("reset restores the checkbox and its expanded panel in a shadow tree", async () => {
    const target = shadowForm();
    render(AccordionCheckbox, { target, props: { label: "Show", checked: true, children } });
    const input = target.querySelector("input")!;
    const panel = target.querySelector<HTMLElement>('[role="region"]')!;
    await fireEvent.click(input);
    expect(panel.hidden).toBe(true);
    target.reset();
    await vi.runAllTimersAsync();
    expect(input.checked).toBe(true);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
});

test("a check list reset updates the bound value outside the document", async () => {
    const target = shadowForm();
    render(CheckListHarness, { target, props: { initial: true } });
    const input = target.querySelector("input")!;
    await fireEvent.click(input);
    expect(target.querySelector("#bound")!.textContent).toBe("off");
    target.reset();
    await vi.runAllTimersAsync();
    expect(input.checked).toBe(true);
    expect(target.querySelector("#bound")!.textContent).toBe("on");
});

test("a task keeps its edited state on cancellation and restores it on reset", async () => {
    const form = shadowForm();
    const target = document.createElement("ul");
    form.append(target);
    render(TaskListItem, { target, props: { label: "Review", checked: true } });
    const input = target.querySelector("input")!;
    const item = target.querySelector("li")!;
    await fireEvent.click(input);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await vi.runAllTimersAsync();
    expect(item.dataset.checked).toBe("false");
    form.reset();
    await vi.runAllTimersAsync();
    expect(input.checked).toBe(true);
    expect(item.dataset.checked).toBe("true");
});
