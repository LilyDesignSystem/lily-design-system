import { render, screen, fireEvent } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "./ChatComposer.vue";

const LABELS = { label: "Message", sendLabel: "Send", stopLabel: "Stop" };
const setup = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => {
    const r = render(Subject, { props: { ...LABELS, ...props }, ...extra });
    const ta = screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement;
    return { ...r, ta };
};
const type = (ta: HTMLTextAreaElement, text: string) => fireEvent.update(ta, text);
const key = (el: HTMLElement, init: KeyboardEventInit) => {
    const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(e);
    return e;
};

describe("ChatComposer", () => {
    test("renders a <form> with the base class, a named textarea and one button", () => {
        const { container, ta } = setup();
        expect(container.querySelector("form.chat-composer")).toBeTruthy();
        expect(ta.classList.contains("chat-composer-input")).toBe(true);
        expect(container.querySelectorAll("button").length).toBe(1);
    });

    test("the button is the send button: type=submit, data-state=send, named by sendLabel", () => {
        const { container } = setup();
        const b = container.querySelector("button")!;
        expect(b.getAttribute("type")).toBe("submit");
        expect(b.getAttribute("data-state")).toBe("send");
        expect(screen.getByRole("button", { name: "Send" })).toBe(b);
    });

    test("the send button is disabled, not hidden, while the text is empty or whitespace", async () => {
        const { ta, container } = setup();
        const b = container.querySelector("button")!;
        expect(b.disabled).toBe(true);
        await type(ta, "   ");
        expect(b.disabled).toBe(true);
        await type(ta, "hi");
        expect(b.disabled).toBe(false);
    });

    test("Enter emits send with the value and prevents the line break", async () => {
        const { ta, emitted } = setup({ modelValue: "hello" });
        const e = key(ta, { key: "Enter" });
        expect(emitted().send).toEqual([["hello"]]);
        expect(e.defaultPrevented).toBe(true);
    });

    test("Shift+Enter does not send (it inserts a line break)", async () => {
        const { ta, emitted } = setup({ modelValue: "hello" });
        const e = key(ta, { key: "Enter", shiftKey: true });
        expect(emitted().send).toBeUndefined();
        expect(e.defaultPrevented).toBe(false);
    });

    test("Enter during IME composition does not send", async () => {
        const { ta, emitted } = setup({ modelValue: "こん" });
        await fireEvent.keyDown(ta, { key: "Enter", isComposing: true });
        expect(emitted().send).toBeUndefined();
    });

    test("Enter on empty text or when disabled does not send", async () => {
        const a = setup();
        await fireEvent.keyDown(a.ta, { key: "Enter" });
        expect(a.emitted().send).toBeUndefined();
        a.unmount();
        const b = setup({ modelValue: "hi", disabled: true });
        await fireEvent.keyDown(b.ta, { key: "Enter" });
        expect(b.emitted().send).toBeUndefined();
    });

    test("submitting the form (the send button) sends", async () => {
        const { container, emitted } = setup({ modelValue: "hello" });
        await fireEvent.submit(container.querySelector("form")!);
        expect(emitted().send).toEqual([["hello"]]);
    });

    test("while busy the same button becomes stop: type=button, data-state=stop, named by stopLabel", () => {
        const { container } = setup({ busy: true, modelValue: "x" });
        const b = container.querySelector("button")!;
        expect(b.getAttribute("type")).toBe("button");
        expect(b.getAttribute("data-state")).toBe("stop");
        expect(screen.getByRole("button", { name: "Stop" })).toBe(b);
        expect(b.disabled).toBe(false);
    });

    test("pressing stop emits stop and never send; Enter while busy does not send", async () => {
        const { container, ta, emitted } = setup({ busy: true, modelValue: "x" });
        await fireEvent.click(container.querySelector("button")!);
        expect(emitted().stop).toHaveLength(1);
        await fireEvent.keyDown(ta, { key: "Enter" });
        expect(emitted().send).toBeUndefined();
    });

    test("rows follow the number of lines, clamped to minRows and maxRows", async () => {
        const { ta } = setup({ minRows: 2, maxRows: 4 });
        expect(ta.rows).toBe(2);
        await type(ta, "a\nb\nc");
        expect(ta.rows).toBe(3);
        await type(ta, "a\nb\nc\nd\ne\nf");
        expect(ta.rows).toBe(4);
    });

    test("disabled disables the textarea and the button", () => {
        const { ta, container } = setup({ disabled: true, modelValue: "x" });
        expect(ta.disabled).toBe(true);
        expect(container.querySelector("button")!.disabled).toBe(true);
    });

    test("passes placeholder and name to the textarea", () => {
        const { ta } = setup({ placeholder: "Ask", name: "msg" });
        expect(ta.placeholder).toBe("Ask");
        expect(ta.name).toBe("msg");
    });

    test("typing updates the v-model", async () => {
        const { ta, emitted } = setup();
        await type(ta, "hello");
        expect(emitted()["update:modelValue"]).toEqual([["hello"]]);
    });

    test("merges attrs (class, id) onto the form", () => {
        const { container } = setup({}, { attrs: { class: "mine", id: "cc1" } });
        const f = container.querySelector("form")!;
        expect(f.id).toBe("cc1");
        expect(f.getAttribute("class")).toBe("chat-composer mine");
    });

    test("renders the default slot before the textarea", () => {
        const { container } = setup(
            {},
            { slots: { default: '<span data-testid="extra">E</span>' } },
        );
        expect(
            container.querySelector("form")!.firstElementChild!.getAttribute("data-testid"),
        ).toBe("extra");
    });
});

test("Enter uses the validated send button and respects cancellation and key repeat", () => {
    const { ta: field, emitted } = setup({ modelValue: "draft", busy: false });
    const count = () => emitted().send?.length ?? 0;
    const form = field.form!;
    const button = form.querySelector("button")!;
    expect(field.getAttribute("aria-label")).toBe("Message");
    const enter = (init: KeyboardEventInit = {}) =>
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    const submitters: (HTMLElement | null)[] = [];
    form.addEventListener("submit", (event) => submitters.push(event.submitter), true);
    field.addEventListener("keydown", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    enter();
    expect(enter({ shiftKey: true })).toBe(true);
    expect(enter({ keyCode: 229 })).toBe(true);
    enter({ repeat: true });
    const attachment = document.createElement("input");
    attachment.required = true;
    form.prepend(attachment);
    expect(enter()).toBe(false);
    expect(submitters).toEqual([]);
    expect(count()).toBe(0);
    attachment.value = "ready";
    form.addEventListener("submit", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    enter();
    expect(count()).toBe(0);
    expect(enter()).toBe(false);
    expect(submitters).toEqual([button, button]);
    expect(count()).toBe(1);
    expect(field.value).toBe("draft");
});

test("the Stop button respects cancellation and never reacts to Enter in the draft", () => {
    const { ta: field, emitted } = setup({ modelValue: "draft", busy: true });
    const count = () => emitted().stop?.length ?? 0;
    const button = field.form!.querySelector("button")!;
    field.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    button.addEventListener("click", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    button.click();
    expect(count()).toBe(0);
    button.click();
    expect(count()).toBe(1);
});

test("the caller can cancel both Send and Enter before the draft is delivered", () => {
    const submitters: (HTMLElement | null)[] = [];
    const { ta, emitted } = setup({
        modelValue: "draft",
        onSubmit: (event: SubmitEvent) => {
            submitters.push(event.submitter);
            event.preventDefault();
        },
    });
    const button = ta.form!.querySelector("button")!;
    button.click();
    ta.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(submitters).toEqual([button, button]);
    expect(emitted().send).toBeUndefined();
});

test.each(["Original", ""])(
    "reset then immediate submit uses the original draft %j",
    async (initial) => {
        const { ta: field, emitted } = setup({ modelValue: initial });
        const sent = () => emitted().send ?? [];
        const edit = (text: string) => type(field, text);
        await edit("Discarded\nsecond line");
        field.form!.reset();
        field.form!.requestSubmit();
        expect(sent()).toEqual(initial ? [[initial]] : []);
        expect(field.value).toBe(initial);
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(field.rows).toBe(1);
        expect(field.form!.querySelector("button")!.disabled).toBe(!initial);
    },
);

test("a cancelled reset keeps the draft and a new edit supersedes a successful reset", async () => {
    const initial = "Original";
    const { ta: field, emitted } = setup({ modelValue: initial });
    const sent = () => emitted().send ?? [];
    const edit = (text: string) => type(field, text);
    await edit("Keep");
    field.form!.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    field.form!.reset();
    key(field, { key: "Enter" });
    field.form!.reset();
    await edit("New draft");
    await new Promise((resolve) => setTimeout(resolve, 5));
    key(field, { key: "Enter" });
    expect(sent()).toEqual([["Keep"], ["New draft"]]);
    expect(field.value).toBe("New draft");
});

test.each(["", "Restored"])(
    "Enter uses the current draft before the next render, initial %j",
    async (initial) => {
        const { ta: field, emitted } = setup({ modelValue: initial });
        const sent = () => emitted().send ?? [];
        const button = field.form!.querySelector("button")!;
        if (initial) {
            await type(field, "");
            expect(button.disabled).toBe(true);
            field.form!.reset();
            field.form!.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            field.form!.reset();
        } else {
            field.value = "First edit";
            field.dispatchEvent(new Event("input", { bubbles: true }));
        }
        const enter = (init: KeyboardEventInit = {}) =>
            field.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    bubbles: true,
                    cancelable: true,
                    ...init,
                }),
            );
        enter({ isComposing: true });
        enter({ repeat: true });
        expect(sent()).toEqual([]);
        const submitters: (HTMLElement | null)[] = [];
        field.form!.addEventListener("submit", (e) => submitters.push(e.submitter), true);
        enter();
        expect(submitters).toEqual([button]);
        expect(sent()).toEqual([[initial || "First edit"]]);
        field.value = "  ";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        enter();
        expect(sent()).toHaveLength(1);
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(field.value).toBe("  ");
    },
);
