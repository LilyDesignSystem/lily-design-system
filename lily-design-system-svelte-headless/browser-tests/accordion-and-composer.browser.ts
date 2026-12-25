import { createRawSnippet, flushSync, hydrate, mount, tick, unmount, type Component } from "svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import AccordionCheckbox from "../components/AccordionCheckbox/AccordionCheckbox.svelte";
import ChatComposer from "../components/ChatComposer/ChatComposer.svelte";

import TextInputWithSearch from "../components/TextInputWithSearch/TextInputWithSearch.svelte";
import TaskListItem from "../components/TaskListItem/TaskListItem.svelte";

// Use the same server output as hydrate.browser.ts. A user can press Space
// after the page arrives but before Svelte has taken over the form.
const written = import.meta.glob<Record<string, string>>("../ssr-tests/.out/server-html.json", {
    eager: true,
    import: "default",
});

test("Space before hydration survives until the form resets", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML = Object.values(written)[0].AccordionCheckbox;
    const field = form.querySelector("input")!;
    field.focus();
    await userEvent.keyboard(" ");
    expect(field.checked).toBe(true);
    const app = hydrate(AccordionCheckbox as unknown as Component, { target: form, props: {} });
    try {
        flushSync();
        expect(form.querySelector("input")).toBe(field);
        expect(field.checked).toBe(true);
        expect(field.getAttribute("aria-expanded")).toBe("true");
        form.reset();
        await tick();
        expect(field.checked).toBe(false);
        expect(field.getAttribute("aria-expanded")).toBe("false");
    } finally {
        await unmount(app);
        form.remove();
    }
});

test("an immediate edit wins after resetting an initially open accordion", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const app = mount(AccordionCheckbox, {
        target: form,
        props: {
            label: "Show",
            checked: true,
            children: createRawSnippet(() => ({ render: () => "<p>Content</p>" })),
        },
    });
    try {
        flushSync();
        const box = form.querySelector("input")!;
        const panel = form.querySelector<HTMLElement>('[role="region"]')!;
        box.focus();
        await userEvent.keyboard(" ");
        expect(panel.hidden).toBe(true);
        form.reset();
        box.click();
        await tick();
        expect(box.checked).toBe(false);
        expect(panel.hidden).toBe(true);
        form.reset();
        await tick();
        expect(box.checked).toBe(true);
        expect(panel.hidden).toBe(false);
    } finally {
        await unmount(app);
        form.remove();
    }
});

test("composer Enter validates, respects cancellation and identifies Send", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const sent: string[] = [];
    const submitters: (HTMLElement | null)[] = [];
    const app = mount(ChatComposer, {
        target: host,
        props: {
            label: "Message",
            sendLabel: "Send",
            stopLabel: "Stop",
            value: "Draft",
            children: createRawSnippet(() => ({
                render: () => '<input aria-label="Attachment" required>',
            })),
            onSend: (message) => sent.push(message),
            onsubmit: (event) => {
                submitters.push(event.submitter);
                if (submitters.length === 1) event.preventDefault();
            },
        },
    });
    try {
        flushSync();
        const field = host.querySelector("textarea")!;
        const send = host.querySelector("button")!;
        field.focus();
        await userEvent.keyboard("{Enter}");
        expect(submitters).toEqual([]);
        host.querySelector("input")!.value = "ready";
        field.focus();
        await userEvent.keyboard("{Enter}");
        expect(sent).toEqual([]);
        await userEvent.keyboard("{Enter}");
        expect(sent).toEqual(["Draft"]);
        expect(submitters).toEqual([send, send]);
        expect(field.value).toBe("Draft");
    } finally {
        await unmount(app);
        host.remove();
    }
});

test("a composer draft typed before hydration can be sent and reset", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = Object.values(written)[0].ChatComposer;
    const field = host.querySelector("textarea")!;
    const sent: string[] = [];
    field.focus();
    await userEvent.keyboard("Early draft");
    expect(field.value).toBe("Early draft");
    const app = hydrate(ChatComposer as unknown as Component, {
        target: host,
        props: { onSend: (message: string) => sent.push(message) },
    });
    try {
        flushSync();
        expect(host.querySelector("textarea")).toBe(field);
        expect(field.value).toBe("Early draft");
        expect(host.querySelector("button")!.disabled).toBe(false);
        await userEvent.keyboard("{Shift>}{Enter}{/Shift}More");
        expect(sent).toEqual([]);
        expect(field.rows).toBe(2);
        await userEvent.keyboard("{Enter}");
        expect(sent).toEqual(["Early draft\nMore"]);
        field.form!.reset();
        field.form!.requestSubmit();
        await tick();
        expect(sent).toEqual(["Early draft\nMore"]);
        expect(field.value).toBe("");
        expect(host.querySelector("button")!.disabled).toBe(true);
    } finally {
        await unmount(app);
        host.remove();
    }
});

test("a query typed before hydration is searched once and can be reset", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML = Object.values(written)[0].TextInputWithSearch;
    const field = form.querySelector("input")!;
    const searches: string[] = [];
    field.focus();
    await userEvent.keyboard("Early query");
    const app = hydrate(TextInputWithSearch as unknown as Component, {
        target: form,
        props: { onsearch: (query: string) => searches.push(query) },
    });
    try {
        flushSync();
        expect(document.activeElement).toBe(field);
        await userEvent.keyboard("{Enter}");
        expect(searches).toEqual(["Early query"]);
        form.reset();
        await tick();
        expect(field.value).toBe("");
    } finally {
        await unmount(app);
        form.remove();
    }
});

test("reset restores a required query before immediate Enter and button activation", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const searches: string[] = [];
    const app = mount(TextInputWithSearch, {
        target: form,
        props: {
            label: "Site",
            inputLabel: "Terms",
            searchLabel: "Find",
            required: true,
            value: "  東京  ",
            onsearch: (query: string) => {
                searches.push(query);
            },
        },
    });
    try {
        flushSync();
        const field = form.querySelector("input")!;
        const edit = (value: string) => {
            field.value = value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
        };
        edit("Discarded");
        form.reset();
        expect(
            field.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    bubbles: true,
                    cancelable: true,
                }),
            ),
        ).toBe(false);
        edit("");
        form.reset();
        form.querySelector("button")!.click();
        edit("إبرة");
        await tick();
        expect(field.value).toBe("إبرة");
        expect(searches).toEqual(["  東京  ", "  東京  "]);
    } finally {
        await unmount(app);
        form.remove();
    }
});

test("a task checked before hydration keeps its state until reset", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const list = form.appendChild(document.createElement("ul"));
    list.innerHTML = Object.values(written)[0].TaskListItem;
    const field = list.querySelector("input")!;
    field.focus();
    await userEvent.keyboard(" ");
    const app = hydrate(TaskListItem as unknown as Component, { target: list, props: {} });
    try {
        flushSync();
        expect(list.querySelector("input")).toBe(field);
        expect(field.checked).toBe(true);
        expect(list.querySelector("li")!.dataset.checked).toBe("true");
        form.reset();
        await tick();
        expect(field.checked).toBe(false);
        expect(list.querySelector("li")!.dataset.checked).toBe("false");
    } finally {
        await unmount(app);
        form.remove();
    }
});

test("composer Enter uses an immediately restored message before the next render", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const sent: string[] = [];
    const app = mount(ChatComposer, {
        target: host,
        props: {
            label: "Message",
            sendLabel: "Send",
            stopLabel: "Stop",
            value: "Saved",
            onSend: (message: string) => sent.push(message),
        },
    });
    try {
        flushSync();
        const field = host.querySelector("textarea")!;
        const button = host.querySelector("button")!;
        field.value = "";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await tick();
        expect(button.disabled).toBe(true);
        field.form!.reset();
        field.form!.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        field.form!.reset();
        const enter = () =>
            field.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
            );
        enter();
        field.value = "Next";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        enter();
        await tick();
        expect(sent).toEqual(["Saved", "Next"]);
        expect(field.value).toBe("Next");
    } finally {
        await unmount(app);
        host.remove();
    }
});
