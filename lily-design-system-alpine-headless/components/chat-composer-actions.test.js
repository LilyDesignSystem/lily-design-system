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
