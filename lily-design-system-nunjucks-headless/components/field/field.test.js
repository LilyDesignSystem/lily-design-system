// @vitest-environment jsdom
// field.js (shared/field-control.ts): a field links its hint and error message to its control (tasks.md P96-T46).
import { afterEach, expect, test } from "vitest";

import { render } from "../../test/render.js";
import { linkFieldMarkup } from "./field.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = "";
});

test("the label's control gets the hint and the error, after none of its own ids are lost", async () => {
    const markup = render(
        "field",
        { error: true },
        `<label for="name">Full name</label>
         <div class="hint" id="name-hint">As on your passport</div>
         <input id="name" aria-describedby="name-counter">
         <div id="messages"><p class="error-message" id="name-error">Enter your full name</p></div>`,
    ).document.body.innerHTML;
    document.body.innerHTML = markup;
    const input = document.getElementById("name");
    const stop = linkFieldMarkup(document.querySelector(".field"));
    expect(input.getAttribute("aria-describedby")).toBe("name-hint name-error name-counter");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const field = document.querySelector(".field");
    expect(field.getAttribute("data-invalid")).toBe("");
    const messages = document.getElementById("messages");
    messages.hidden = true;
    await tick();
    expect(input.getAttribute("aria-describedby")).toBe("name-hint name-counter");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(field.hasAttribute("data-invalid")).toBe(false);
    messages.hidden = false;
    await tick();
    expect(input.getAttribute("aria-describedby")).toBe("name-hint name-error name-counter");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    document.getElementById("name-error").remove();
    await tick();
    expect(input.getAttribute("aria-describedby")).toBe("name-hint name-counter");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    stop();
});
