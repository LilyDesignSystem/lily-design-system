import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { mount } from "../test/mount.js";

it("the initial empty Send is disabled and Space on Stop never submits the busy form", async () => {
    await mount("chat-composer");
    const form = document.querySelector("#chat-composer-busy");
    expect(document.querySelector("button").disabled).toBe(true);
    const textarea = form.querySelector("textarea");
    expect(textarea.getAttribute("aria-label")).toBe("Message");
    const events = [];
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        events.push("submit");
    });
    form.querySelector("button").addEventListener("click", () => events.push("stop"));
    const user = userEvent.setup();
    textarea.focus();
    await user.tab();
    await user.keyboard(" ");
    expect(events).toEqual(["stop"]);
});

it("each composer restores its own native draft and respects reset cancellation", async () => {
    await mount("chat-composer");
    const [empty, busy] = document.querySelectorAll(".chat-composer-input");
    empty.value = "New";
    busy.value = "Replacement";
    busy.form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    busy.form.reset();
    expect(busy.value).toBe("Replacement");
    busy.form.reset();
    expect(busy.value).toBe("Explain headless components");
    expect(empty.value).toBe("New");
    empty.form.reset();
    expect(empty.value).toBe("");
});

it("Send follows the current draft before Enter and submits through native validation", async () => {
    await mount("chat-composer");
    const form = document.querySelector("form");
    const field = form.querySelector("textarea");
    const send = form.querySelector("button");
    const extra = document.createElement("input");
    extra.required = true;
    form.prepend(extra);
    const sent = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        sent.push([event.submitter, field.value]);
    });
    const enter = (init = {}) =>
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    field.value = "First\nline";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    expect(send.disabled).toBe(false);
    expect(field.rows).toBe(2);
    expect(enter()).toBe(false);
    extra.value = "ready";
    expect(enter({ isComposing: true })).toBe(true);
    expect(enter({ shiftKey: true })).toBe(true);
    expect(enter({ repeat: true })).toBe(false);
    field.addEventListener("keydown", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    enter();
    expect(sent).toEqual([]);
    enter();
    expect(sent).toEqual([[send, "First\nline"]]);
    form.reset();
    enter();
    expect(field.value).toBe("");
    expect(field.rows).toBe(1);
    expect(send.disabled).toBe(true);
});

it("a restored draft can send immediately and a busy composer cannot", async () => {
    await mount("chat-composer");
    const [field, busy] = document.querySelectorAll(".chat-composer-input");
    const sent = [];
    for (const draft of [field, busy]) {
        draft.form.addEventListener("submit", (e) => {
            e.preventDefault();
            sent.push(draft.value);
        });
        draft.defaultValue = "Original";
        draft.value = "";
        draft.dispatchEvent(new Event("input", { bubbles: true }));
        draft.form.reset();
        draft.form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        draft.form.reset();
        draft.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
    }
    expect(sent).toEqual(["Original"]);
    expect(busy.form.querySelector("button").disabled).toBe(false);
});
