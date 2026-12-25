import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";
import { on } from "../../test/keys.js";

const name = "chat-composer";
const base = { label: "Message", sendLabel: "Send", stopLabel: "Stop" };
const doc = (extra = {}) => render(name, { ...base, ...extra }).document;

describe("chat-composer", () => {
    it("renders a <form> with the base class, a named textarea and one button", () => {
        const d = doc();
        expect(d.querySelector("form.chat-composer")).toBeTruthy();
        expect(d.querySelector("textarea.chat-composer-input").getAttribute("aria-label")).toBe(
            "Message",
        );
        expect(d.querySelectorAll("button").length).toBe(1);
    });

    it("the button is the send button by default", () => {
        const b = doc().querySelector("button");
        expect(b.getAttribute("type")).toBe("submit");
        expect(b.getAttribute("data-state")).toBe("send");
        expect(b.textContent.trim()).toBe("Send");
    });

    it("the send button is disabled, not hidden, when the value is empty or whitespace, and enabled otherwise", () => {
        expect(doc().querySelector("button").hasAttribute("disabled")).toBe(true);
        expect(doc({ value: "   " }).querySelector("button").hasAttribute("disabled")).toBe(true);
        expect(doc({ value: "hi" }).querySelector("button").hasAttribute("disabled")).toBe(false);
    });

    it("busy renders the button as stop: type=button, data-state=stop, stopLabel, enabled", () => {
        const b = doc({ busy: true, value: "x" }).querySelector("button");
        expect(b.getAttribute("type")).toBe("button");
        expect(b.getAttribute("data-state")).toBe("stop");
        expect(b.textContent.trim()).toBe("Stop");
        expect(b.hasAttribute("disabled")).toBe(false);
    });

    it("the value is the textarea content", () => {
        expect(doc({ value: "hello" }).querySelector("textarea").textContent).toBe("hello");
    });

    it("rows follow the line count, clamped to minRows and maxRows", () => {
        expect(doc({ minRows: 2, maxRows: 4 }).querySelector("textarea").getAttribute("rows")).toBe(
            "2",
        );
        expect(
            doc({ minRows: 2, maxRows: 4, value: "a\nb\nc" })
                .querySelector("textarea")
                .getAttribute("rows"),
        ).toBe("3");
        expect(
            doc({ minRows: 2, maxRows: 4, value: "a\nb\nc\nd\ne\nf" })
                .querySelector("textarea")
                .getAttribute("rows"),
        ).toBe("4");
    });

    it("disabled disables the textarea and the button", () => {
        const d = doc({ disabled: true, value: "x" });
        expect(d.querySelector("textarea").hasAttribute("disabled")).toBe(true);
        expect(d.querySelector("button").hasAttribute("disabled")).toBe(true);
    });

    it("passes placeholder and name to the textarea", () => {
        const t = doc({ placeholder: "Ask", name: "msg" }).querySelector("textarea");
        expect(t.getAttribute("placeholder")).toBe("Ask");
        expect(t.getAttribute("name")).toBe("msg");
    });

    it("puts the base class first, then the consumer class, and sets id and attributes", () => {
        const f = doc({ classes: "mine", id: "cc1", attributes: { "data-x": "1" } }).querySelector(
            "form",
        );
        expect(f.getAttribute("class")).toBe("chat-composer mine");
        expect(f.getAttribute("id")).toBe("cc1");
        expect(f.getAttribute("data-x")).toBe("1");
    });

    it("renders params.html before the textarea", () => {
        const f = doc({ html: '<span data-testid="extra">E</span>' }).querySelector("form");
        expect(f.firstElementChild.getAttribute("data-testid")).toBe("extra");
    });

    it("contains no <style> or <script> tags or inline styles", () => {
        const { html } = render(name, { ...base, busy: true });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("style=");
    });
});

describe("chat-composer keys", () => {
    it("Enter sends, Shift+Enter does not, and the button follows the text", () => {
        const { document } = render("chat-composer", {
            label: "Message",
            sendLabel: "Send",
            stopLabel: "Stop",
        });
        autoInit(document);
        const form = document.querySelector("form");
        const input = document.querySelector("textarea");
        const button = document.querySelector("button");
        let sent = 0;
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            sent++;
        });
        on(input).press("Enter");
        expect(sent).toBe(0);
        input.value = "Hello";
        input.dispatchEvent(new document.defaultView.Event("input", { bubbles: true }));
        expect(button.disabled).toBe(false);
        on(input).press("Enter", { shiftKey: true });
        on(input).press("Enter", { isComposing: true });
        expect(sent).toBe(0);
        on(input).press("Enter");
        expect(sent).toBe(1);
    });

    it("the stop button reports stop", () => {
        const { document } = render("chat-composer", {
            label: "M",
            sendLabel: "S",
            stopLabel: "T",
            busy: true,
        });
        autoInit(document);
        let stopped = 0;
        document.querySelector("form").addEventListener("stop", () => stopped++);
        document.querySelector("button").click();
        expect(stopped).toBe(1);
    });
});

it("submits through Send exactly once after an attachment is valid", () => {
    const document = doc({ value: "draft" });
    const form = document.querySelector("form");
    const input = form.querySelector("textarea");
    const button = form.querySelector("button");
    const attachment = document.createElement("input");
    form.prepend(attachment);
    autoInit(document);
    const submitters = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submitters.push(event.submitter);
    });
    input.addEventListener("keydown", (e) => e.preventDefault(), { capture: true, once: true });
    on(input).press("Enter");
    for (const init of [{ keyCode: 229 }, { repeat: true }, { ctrlKey: true }, { shiftKey: true }])
        on(input).press("Enter", init);
    attachment.required = true;
    on(input).press("Enter");
    expect(submitters).toEqual([]);
    attachment.value = "ready";
    on(input).press("Enter");
    expect(submitters).toEqual([button]);
});

it("a cancelled click does not stop a reply", () => {
    const document = doc({ busy: true });
    autoInit(document);
    const button = document.querySelector("button");
    let stops = 0;
    document.querySelector("form").addEventListener("stop", () => stops++);
    button.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true });
    button.click();
    expect(stops).toBe(0);
    button.click();
    expect(stops).toBe(1);
});

it("reset refreshes Send before the next Enter", () => {
    const document = doc({ value: "draft" });
    autoInit(document);
    const form = document.querySelector("form");
    const input = form.querySelector("textarea");
    const button = form.querySelector("button");
    input.value = "";
    input.dispatchEvent(new document.defaultView.Event("input"));
    expect(button.disabled).toBe(true);
    form.reset();
    let sent = 0;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        sent++;
    });
    on(input).press("Enter");
    expect(button.disabled).toBe(false);
    expect(sent).toBe(1);
});

it("a cancelled reset keeps the draft and a new edit after reset wins", async () => {
    const document = doc({ value: "Original" });
    autoInit(document);
    const input = document.querySelector("textarea");
    const form = input.form;
    const sent = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        sent.push(input.value);
    });
    const edit = (value) => {
        input.value = value;
        input.dispatchEvent(new document.defaultView.Event("input"));
    };
    edit("Keep");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    on(input).press("Enter");
    form.reset();
    on(input).press("Enter");
    form.reset();
    edit("New\ndraft");
    await new Promise((resolve) => setTimeout(resolve, 5));
    on(input).press("Enter");
    expect(sent).toEqual(["Keep", "Original", "New\ndraft"]);
    expect(input.rows).toBe(2);
});

it("a cancelled second reset still leaves the first draft ready for Enter", () => {
    const document = doc({ value: "Saved" });
    autoInit(document);
    const field = document.querySelector("textarea");
    field.value = "";
    field.dispatchEvent(new document.defaultView.Event("input"));
    const sent = [];
    field.form.addEventListener("submit", (e) => {
        e.preventDefault();
        sent.push(field.value);
    });
    field.form.reset();
    field.form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    field.form.reset();
    on(field).press("Enter", { isComposing: true });
    on(field).press("Enter", { repeat: true });
    on(field).press("Enter");
    expect(sent).toEqual(["Saved"]);
});
