// Behaviour tests for src/LilyBlazorHeadless/Components/Field.razor.js and wwwroot/form-reset.js (tasks.md P96-T45,
// P96-T46): bUnit renders the markup but runs no script, so the browser half is tested here.
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/field-link.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
for (const k of ["window", "document", "HTMLElement", "Node", "MutationObserver", "Event"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach: attachAccordion } =
    await import("../../src/LilyBlazorHeadless/wwwroot/accordion-checkbox.js");
const { attach } = await import("../../src/LilyBlazorHeadless/Components/Field.razor.js");
const {
    attachFormReset,
    attachRangeReset,
    attachRangePairReset,
    attachRatingReset,
    attachRegionReset,
    attachDecisionReset,
} = await import("../../src/LilyBlazorHeadless/wwwroot/form-reset.js");

test("accordion reset follows the native owner, preserves subsequent edits and restores panel focus", async () => {
    document.body.innerHTML =
        '<form id="one"><input type="checkbox"><div role="region"><button type="button">Inner</button></div></form><form id="two"></form>';
    const [one, two] = document.forms;
    const box = one.querySelector("input");
    const panel = one.querySelector("div");
    const calls = [];
    const handle = attachAccordion(
        box,
        panel,
        { invokeMethodAsync: (name) => calls.push(name) },
        false,
    );
    const tick = () => new Promise((resolve) => setTimeout(resolve, 5));
    box.click();
    box.defaultChecked = true;
    handle.set(true);
    assert.equal(box.defaultChecked, false);
    assert.equal(box.checked, true);
    box.setAttribute("form", "two");
    one.reset();
    await tick();
    assert.deepEqual(calls, []);
    two.reset();
    box.click();
    await tick();
    assert.equal(box.checked, true);
    assert.deepEqual(calls, []);
    one.querySelector("button").focus();
    two.reset();
    two.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    two.reset();
    await tick();
    assert.deepEqual(calls, ["OnFormReset"]);
    assert.equal(box.checked, false);
    assert.equal(document.activeElement, box);
    two.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 1);
});

test("an initially expanded accordion keeps an immediate edit after reset and reports the next reset once", async () => {
    document.body.innerHTML =
        '<form><input type="checkbox" checked><div role="region"></div></form>';
    const form = document.forms[0];
    const box = form.querySelector("input");
    const calls = [];
    const handle = attachAccordion(
        box,
        form.querySelector("div"),
        { invokeMethodAsync: (name) => calls.push(name) },
        true,
    );
    box.click();
    box.defaultChecked = false;
    handle.set(false);
    assert.equal(box.checked, false);
    form.reset();
    box.click();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(box.checked, false);
    assert.deepEqual(calls, []);
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(box.checked, true);
    assert.deepEqual(calls, ["OnFormReset"]);
    handle.dispose();
});

test("Field puts its ids first on the control, keeps the consumer's, and takes back only its own", () => {
    document.body.innerHTML = `<div class="field"><label for="medicine">Medicine</label>
        <p id="medicine-desc">As on the label</p>
        <input id="medicine" aria-describedby="counter">
        <p id="medicine-error">Choose a medicine</p></div>`;
    const root = document.querySelector(".field");
    const input = document.getElementById("medicine");
    const handle = attach(root);
    handle.set("medicine", "medicine-desc medicine-error", true);
    assert.equal(input.getAttribute("aria-describedby"), "medicine-desc medicine-error counter");
    assert.equal(input.getAttribute("aria-invalid"), "true");
    handle.set("medicine", "medicine-desc", false);
    assert.equal(input.getAttribute("aria-describedby"), "medicine-desc counter");
    assert.equal(input.hasAttribute("aria-invalid"), false);
    handle.dispose();
});

test("a form reset calls the component back one tick later, and not when cancelled", async () => {
    document.body.innerHTML = `<form id="f"></form><button><input type="hidden" name="r" form="f"></button>`;
    const form = document.getElementById("f");
    const calls = [];
    const dotnet = { invokeMethodAsync: (name) => (calls.push(name), Promise.resolve()) };
    const handle = attachFormReset(document.querySelector("input"), dotnet, "OnFormReset");
    form.reset();
    assert.deepEqual(calls, []);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.dispatchEvent(new Event("reset", { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
    handle.dispose();
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
});

test("a cancelled reset cannot replace an accepted reset and the current form owns the callback", async () => {
    document.body.innerHTML =
        '<form id="a"></form><form id="b"></form><input type="hidden" form="a">';
    const [a, b] = document.forms;
    const field = document.querySelector("input");
    const calls = [];
    const handle = attachFormReset(
        field,
        {
            invokeMethodAsync(name) {
                calls.push(name);
            },
        },
        "reset",
    );
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    a.reset();
    a.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    a.reset();
    await tick();
    assert.deepEqual(calls, ["reset"]);
    a.reset();
    field.setAttribute("form", "b");
    await tick();
    assert.deepEqual(calls, ["reset"]);
    b.reset();
    await tick();
    assert.deepEqual(calls, ["reset", "reset"]);
    b.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 2);
});

test("a switch sends its pending reset before the delegated click and stops on disposal", async () => {
    document.body.innerHTML =
        '<form><button type="button" role="switch"><input type="hidden" name="r"></button></form>';
    const form = document.querySelector("form");
    const button = form.querySelector("button");
    const calls = [];
    const handle = attachFormReset(
        form.querySelector("input"),
        {
            invokeMethodAsync(name) {
                calls.push(name);
            },
        },
        "reset",
    );
    form.addEventListener("click", () => calls.push("toggle"));
    form.reset();
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["reset", "toggle"]);
    form.reset();
    handle.dispose();
    button.click();
    assert.deepEqual(calls, ["reset", "toggle", "toggle"]);
});

test("a rating fieldset follows its owner and keeps later choices", async () => {
    document.body.innerHTML =
        '<form id="one"></form><form id="two"></form><fieldset form="one"><input type="radio" name="rating" value="0" form="one"><input type="radio" name="rating" value="4" form="one"></fieldset>';
    const [first, second] = document.forms;
    const group = document.querySelector("fieldset");
    const [zero, four] = group.querySelectorAll("input");
    const calls = [];
    const handle = attachRatingReset(
        group,
        {
            invokeMethodAsync(method) {
                calls.push(method);
            },
        },
        "Reset",
        "4",
    );
    const wait = () => new Promise((resolve) => setTimeout(resolve, 0));
    first.reset();
    zero.click();
    await wait();
    assert.deepEqual(calls, []);
    assert.equal(zero.checked, true);
    first.reset();
    first.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    first.reset();
    await wait();
    assert.deepEqual(calls, ["Reset"]);
    assert.equal(four.checked, true);
    for (const part of [group, zero, four]) part.setAttribute("form", "two");
    first.reset();
    await wait();
    assert.deepEqual(calls, ["Reset"]);
    second.reset();
    handle.dispose();
    await wait();
    assert.deepEqual(calls, ["Reset"]);
});

test("a map resets all other regions before the newer change reaches Blazor", async () => {
    document.body.innerHTML =
        '<form id="owner"></form><fieldset form="owner"><div class="body-map-figure"><input type="checkbox" checked></div><div class="body-map-regions"><input type="checkbox" name="sites" value="head" form="owner"><input type="checkbox" name="sites" value="arm" form="owner"></div></fieldset>';
    const form = document.forms[0];
    const group = document.querySelector("fieldset");
    const [extra, head, arm] = group.querySelectorAll("input");
    const calls = [];
    const handle = attachRegionReset(
        group,
        {
            invokeMethodAsync(method) {
                calls.push(method);
            },
        },
        "reset",
        ["head"],
    );
    const wait = () => new Promise((resolve) => setTimeout(resolve, 0));
    const onChange = () => calls.push("change");
    document.addEventListener("change", onChange);
    try {
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await wait();
        assert.deepEqual(calls, []);
        form.reset();
        arm.click();
        await wait();
        assert.deepEqual(calls, ["reset", "change"]);
        assert.equal(head.checked, true);
        assert.equal(arm.checked, true);
        assert.equal(extra.checked, true);
        form.reset();
        head.click();
        await wait();
        assert.equal(head.checked, false);
        assert.equal(arm.checked, false);
        form.reset();
        await wait();
        assert.equal(head.checked, true);
        assert.equal(arm.checked, false);
        form.reset();
        handle.dispose();
        await wait();
        assert.deepEqual(calls, ["reset", "change", "reset", "change", "reset"]);
    } finally {
        document.removeEventListener("change", onChange);
        handle.dispose();
    }
});

test("only the current override form can reset a decision, before delegated submit", async () => {
    document.body.innerHTML =
        '<div><form></form><form class="decision-support-card-override"><select class="decision-support-card-override-reason"><option></option><option value="0">Other</option></select></form></div>';
    const root = document.querySelector("div");
    const [other, form] = document.forms;
    const select = form.querySelector("select");
    const calls = [];
    const handle = attachDecisionReset(
        root,
        {
            invokeMethodAsync(method) {
                calls.push(method);
            },
        },
        "reset",
    );
    const wait = () => new Promise((resolve) => setTimeout(resolve, 0));
    const submit = () => calls.push("submit");
    document.addEventListener("submit", submit);
    try {
        other.reset();
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await wait();
        assert.deepEqual(calls, []);
        form.reset();
        select.value = "0";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await wait();
        assert.deepEqual(calls, []);
        form.reset();
        form.dispatchEvent(new Event("submit", { bubbles: true }));
        await wait();
        assert.deepEqual(calls, ["reset", "submit"]);
        form.reset();
        const fresh = form.cloneNode(true);
        form.replaceWith(fresh);
        await wait();
        assert.deepEqual(calls, ["reset", "submit"]);
        fresh.reset();
        await wait();
        assert.deepEqual(calls, ["reset", "submit", "reset"]);
        fresh.reset();
        handle.dispose();
        await wait();
        assert.deepEqual(calls, ["reset", "submit", "reset"]);
    } finally {
        document.removeEventListener("submit", submit);
        handle.dispose();
    }
});

test("range resets use the first angle, live scale and current form unless a newer edit wins", async () => {
    document.body.innerHTML =
        '<form id="one"></form><form id="two"></form><input type="range" form="one" min="0" max="360" step="15">';
    const [one, two] = document.forms;
    const field = document.querySelector("input");
    const calls = [];
    const dotnet = { invokeMethodAsync: (...args) => calls.push(args) };
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    const handle = attachRangeReset(field, 195, dotnet, "Reset");
    field.value = "225";
    one.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    one.reset();
    await tick();
    assert.equal(field.value, "225");
    one.reset();
    field.value = "240";
    field.dispatchEvent(new Event("input"));
    await tick();
    assert.equal(field.value, "240");
    field.setAttribute("form", "two");
    one.reset();
    await tick();
    assert.deepEqual(calls, []);
    two.reset();
    assert.equal(field.value, "195");
    await tick();
    assert.deepEqual(calls, [["Reset", 195]]);
    field.max = "165";
    field.disabled = true;
    two.reset();
    await tick();
    assert.deepEqual(calls.at(-1), ["Reset", 165]);
    two.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 2);
});

for (const cancelled of [1, 2]) {
    test(`range restores its fractional default when reset ${cancelled} of two is cancelled`, async () => {
        document.body.innerHTML =
            '<form id="settings"></form><input type="range" min="100" max="200" step="0.25" name="speed" value="150.25" form="settings">';
        const form = document.forms[0];
        const field = document.querySelector("input");
        const calls = [];
        const handle = attachRangeReset(
            field,
            150.25,
            { invokeMethodAsync: (...args) => calls.push(args) },
            "OnFormReset",
        );
        try {
            field.value = "180";
            let count = 0;
            form.addEventListener("reset", (event) => {
                if (++count === cancelled) event.preventDefault();
            });
            form.reset();
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            assert.equal(new window.FormData(form).get("speed"), "150.25");
            assert.deepEqual(calls, [["OnFormReset", 150.25]]);
        } finally {
            handle.dispose();
        }
    });
}

test("late range attachment preserves the current position until an accepted reset", async () => {
    document.body.innerHTML = '<form><input type="range" value="70" name="zoom"></form>';
    const field = document.querySelector("input");
    const calls = [];
    const handle = attachRangeReset(
        field,
        25,
        { invokeMethodAsync: (...args) => calls.push(args) },
        "OnFormReset",
    );
    try {
        assert.equal(field.valueAsNumber, 70);
        assert.equal(field.defaultValue, "25");
        field.form.reset();
        assert.equal(field.valueAsNumber, 25);
        field.value = "85";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.equal(field.valueAsNumber, 85);
        assert.deepEqual(calls, []);
        field.form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.deepEqual(calls, [["OnFormReset", 25]]);
    } finally {
        handle.dispose();
    }
});

test("a queued input from a disabled range cannot swallow a completed reset", async () => {
    document.body.innerHTML = '<form><fieldset><input type="range" value="25"></fieldset></form>';
    const field = document.querySelector("input");
    const calls = [];
    const handle = attachRangeReset(
        field,
        25,
        { invokeMethodAsync: (...args) => calls.push(args) },
        "OnFormReset",
    );
    try {
        field.value = "60";
        field.form.reset();
        field.closest("fieldset").disabled = true;
        field.value = "70";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.equal(field.valueAsNumber, 25);
        assert.deepEqual(calls, [["OnFormReset", 25]]);
    } finally {
        handle.dispose();
    }
});

test("a range reset pending on an old form cannot change the new owner's value", async () => {
    document.body.innerHTML =
        '<form id="first"></form><form id="next"></form><input type="range" value="25" form="first">';
    const field = document.querySelector("input");
    const calls = [];
    const handle = attachRangeReset(
        field,
        25,
        { invokeMethodAsync: (...args) => calls.push(args) },
        "OnFormReset",
    );
    try {
        field.form.reset();
        field.setAttribute("form", "next");
        field.value = "70";
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.equal(field.valueAsNumber, 70);
        assert.deepEqual(calls, []);
        field.form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.deepEqual(calls, [["OnFormReset", 25]]);
    } finally {
        handle.dispose();
    }
});

function rangePairFixture() {
    document.body.innerHTML = `
        <form id="one"></form><form id="two"></form>
        <fieldset form="one">
            <input type="range" form="one" min="0" max="100" step="0.5" name="min" value="35">
            <input type="range" form="one" min="0" max="100" step="0.5" name="max" value="55">
        </fieldset>`;
    const group = document.querySelector("fieldset");
    const [low, high] = group.querySelectorAll("input");
    const [one, two] = document.forms;
    const calls = [];
    const handle = attachRangePairReset(
        group,
        20.5,
        80.5,
        { invokeMethodAsync: (...args) => calls.push(args) },
        "Reset",
    );
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    return { group, low, high, one, two, calls, handle, tick };
}

test("two thumbs keep newer positions on attachment and reset together on their current scale", async () => {
    const { group, low, high, one, calls, handle, tick } = rangePairFixture();
    try {
        assert.deepEqual([low.value, high.value], ["35", "55"]);
        one.reset();
        assert.deepEqual(
            [...new window.FormData(one)],
            [
                ["min", "20.5"],
                ["max", "80.5"],
            ],
        );
        one.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        one.reset();
        await tick();
        assert.deepEqual(calls, [["Reset", 20.5, 80.5]]);
        group.disabled = true;
        low.min = high.min = "30";
        low.max = high.max = "70";
        one.reset();
        low.value = "42";
        low.dispatchEvent(new Event("input", { bubbles: true }));
        await tick();
        assert.deepEqual([low.value, high.value], ["30", "70"]);
        assert.deepEqual(calls.at(-1), ["Reset", 30, 70]);
    } finally {
        handle.dispose();
    }
});

for (const side of ["low", "high"]) {
    test(`an immediate ${side} edit follows the accepted pair reset before delegated input`, async () => {
        const { low, high, one, calls, handle, tick } = rangePairFixture();
        const field = side === "low" ? low : high;
        try {
            one.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            one.reset();
            await tick();
            assert.deepEqual(calls, []);
            one.reset();
            field.value = side === "low" ? "95" : "5";
            field.parentElement.addEventListener("input", () =>
                calls.push(["input", low.value, high.value]),
            );
            field.dispatchEvent(new Event("input", { bubbles: true }));
            await tick();
            const stop = side === "low" ? "80.5" : "20.5";
            assert.deepEqual(calls, [
                ["Reset", 20.5, 80.5],
                ["input", stop, stop],
            ]);
        } finally {
            handle.dispose();
        }
    });
}

test("a pending pair reset cannot outlive its owner or listener", async () => {
    const { group, low, high, one, two, calls, handle, tick } = rangePairFixture();
    one.reset();
    for (const element of [group, low, high]) element.setAttribute("form", "two");
    low.value = "34";
    high.value = "56";
    await tick();
    assert.deepEqual([low.value, high.value], ["34", "56"]);
    assert.deepEqual(calls, []);
    two.reset();
    await tick();
    assert.deepEqual(calls, [["Reset", 20.5, 80.5]]);
    two.reset();
    handle.dispose();
    low.value = "92";
    low.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
    assert.equal(low.value, "92");
    assert.equal(calls.length, 1);
});
