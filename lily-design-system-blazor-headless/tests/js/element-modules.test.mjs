// Behaviour tests for the small element modules: TagInputDiv.razor.js, HorizontalScroller.razor.js and Details.razor.js
// (mirrors the key cases in the Svelte tests).
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/element-modules.test.mjs
// Needs the `jsdom` package (resolved normally, or via the JSDOM_PATH env var).
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { importComponent } from "./import-component.mjs";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
const { document, KeyboardEvent, Event } = dom.window;
// Details.razor.js listens for beforeprint and afterprint on the window.
globalThis.window = dom.window;
// TagInputDiv.razor.js dispatches an input event of its own.
globalThis.Event = Event;
const modules = "../../src/LilyBlazorHeadless/Components/";
const tagInputDiv = await import(`${modules}TagInputDiv.razor.js`);
const scroller = await import(`${modules}HorizontalScroller.razor.js`);
const chatComposer = await importComponent("ChatComposer");
const details = await import(`${modules}Details.razor.js`);

const recorder = () => {
    const calls = [];
    return { calls, invokeMethodAsync: (...args) => calls.push(args) };
};
const press = (node, key, init = {}) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    node.dispatchEvent(event);
    return event;
};
const field = (value) => {
    const input = document.createElement("input");
    input.value = value;
    return input;
};

test("TagInputDiv: Enter with text adds the trimmed text, clears the field and stays out of the form", async () => {
    const input = field("  one  ");
    const dotnet = recorder();
    tagInputDiv.attach(input, dotnet);
    assert.equal(press(input, "Enter").defaultPrevented, true);
    assert.deepEqual(dotnet.calls, [["OnTagAdd", "one"]]);
    await Promise.resolve();
    assert.equal(input.value, "");
});

// P96-T16: CanAdd returning false in .NET rejects the tag, and the field keeps the text.
test("TagInputDiv: a tag .NET rejects keeps the text", async () => {
    const input = field("too long");
    const calls = [];
    tagInputDiv.attach(input, {
        invokeMethodAsync: (...args) => (calls.push(args), Promise.resolve(false)),
    });
    assert.equal(press(input, "Enter").defaultPrevented, true);
    assert.deepEqual(calls, [["OnTagAdd", "too long"]]);
    await new Promise((resolve) => setTimeout(resolve));
    assert.equal(input.value, "too long");
});

const answering = (answer) => {
    const calls = [];
    return { calls, invokeMethodAsync: (...args) => (calls.push(args), Promise.resolve(answer)) };
};
const paste = (node, text) => {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    event.clipboardData = { getData: () => text };
    node.dispatchEvent(event);
    return event;
};
const settled = () => new Promise((resolve) => setTimeout(resolve));

// P85-T9: with Parse, .NET splits the text and answers with what to keep or insert.
test("TagInputDiv with Parse: Enter sends the whole text and keeps what .NET refuses", async () => {
    const input = field("a, b");
    const dotnet = answering("b");
    tagInputDiv.attach(input, dotnet, true);
    assert.equal(press(input, "Enter").defaultPrevented, true);
    assert.deepEqual(dotnet.calls, [["OnTagsAdd", "a, b"]]);
    await settled();
    assert.equal(input.value, "b");
});

test("TagInputDiv with Parse: a paste puts .NET's answer where the selection was", async () => {
    const input = document.body.appendChild(field("xy"));
    input.setSelectionRange(1, 1);
    let inputs = 0;
    input.addEventListener("input", () => inputs++);
    const dotnet = answering("b");
    const handle = tagInputDiv.attach(input, dotnet, true);
    assert.equal(paste(input, "a,b").defaultPrevented, true);
    assert.deepEqual(dotnet.calls, [["OnTagsPaste", "a,b"]]);
    await settled();
    assert.equal(input.value, "xby");
    assert.equal(input.selectionStart, 2);
    assert.equal(inputs, 1);
    handle.dispose();
    assert.equal(paste(input, "c").defaultPrevented, false);
    input.remove();
});

test("TagInputDiv with Parse: a paste whose tags were all added inserts nothing", async () => {
    const input = field("x");
    tagInputDiv.attach(input, answering(""), true);
    paste(input, "a,b");
    await settled();
    assert.equal(input.value, "x");
});

test("TagInputDiv: the browser's own insertText is used where it has it, for undo and maxlength", async () => {
    const input = document.body.appendChild(field(""));
    input.focus();
    const commands = [];
    document.execCommand = (...args) => (commands.push(args), true);
    tagInputDiv.attach(input, answering("a"), true);
    paste(input, "a");
    await settled();
    delete document.execCommand;
    input.remove();
    assert.deepEqual(commands, [["insertText", false, "a"]]);
    assert.equal(input.value, "");
});

test("TagInputDiv with no Parse leaves a paste alone", () => {
    const input = field("");
    const dotnet = recorder();
    tagInputDiv.attach(input, dotnet, false);
    assert.equal(paste(input, "a,b").defaultPrevented, false);
    assert.deepEqual(dotnet.calls, []);
});

test("TagInputDiv: Enter with no text is a normal Enter, so a form can submit", () => {
    const input = field("   ");
    const dotnet = recorder();
    tagInputDiv.attach(input, dotnet);
    assert.equal(press(input, "Enter").defaultPrevented, false);
    assert.deepEqual(dotnet.calls, []);
});

test("TagInputDiv: Enter that confirms an IME composition adds nothing", () => {
    const input = field("にほん");
    const dotnet = recorder();
    tagInputDiv.attach(input, dotnet);
    assert.equal(press(input, "Enter", { isComposing: true }).defaultPrevented, false);
    assert.deepEqual(dotnet.calls, []);
});

test("TagInputDiv: other keys are left alone, and dispose detaches", () => {
    const input = field("one");
    const dotnet = recorder();
    const handle = tagInputDiv.attach(input, dotnet);
    assert.equal(press(input, "a").defaultPrevented, false);
    handle.dispose();
    press(input, "Enter");
    assert.deepEqual(dotnet.calls, []);
});

const region = () => {
    const node = document.createElement("div");
    node.dataset.step = "40";
    node.scrolls = [];
    node.scrollBy = (o) => node.scrolls.push(["by", o.left]);
    node.scrollTo = (o) => node.scrolls.push(["to", o.left]);
    Object.defineProperty(node, "scrollWidth", { value: 900 });
    // Computed direction requires a mounted element.
    document.body.replaceChildren(node);
    return node;
};

test("HorizontalScroller: arrows move by the step, Home and End go to the ends", () => {
    const node = region();
    scroller.attach(node);
    for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) {
        assert.equal(press(node, key).defaultPrevented, true, key);
    }
    assert.deepEqual(node.scrolls, [
        ["by", 40],
        ["by", -40],
        ["to", 0],
        ["to", 900],
    ]);
});

test("HorizontalScroller: End goes the other way in right-to-left", () => {
    const node = region();
    node.style.direction = "rtl";
    scroller.attach(node);
    press(node, "End");
    assert.deepEqual(node.scrolls, [["to", -900]]);
});

test("ChatComposer: plain Enter sends, and Shift+Enter and an IME composition do not", () => {
    const form = document.createElement("form");
    form.innerHTML = '<textarea class="chat-composer-input">draft</textarea><button type="submit" class="chat-composer-button">Send</button>';
    document.body.append(form);
    let sent = 0;
    form.requestSubmit = () => sent++;
    const field = form.querySelector("textarea");
    const handle = chatComposer.attach(form);
    assert.equal(press(field, "Enter").defaultPrevented, true);
    assert.equal(sent, 1);
    assert.equal(press(field, "Enter", { shiftKey: true }).defaultPrevented, false);
    assert.equal(press(field, "Enter", { isComposing: true }).defaultPrevented, false);
    assert.equal(press(field, "a").defaultPrevented, false);
    assert.equal(sent, 1);
    handle.dispose();
    press(field, "Enter");
    assert.equal(sent, 1);
});

test("HorizontalScroller: reads a new step, and leaves other keys alone", () => {
    const node = region();
    const handle = scroller.attach(node);
    node.dataset.step = "10";
    press(node, "ArrowRight");
    assert.equal(press(node, "ArrowDown").defaultPrevented, false);
    handle.dispose();
    press(node, "ArrowRight");
    assert.deepEqual(node.scrolls, [["by", 10]]);
});

test("Details: the toggle event reports the element's state, whichever way it went", () => {
    const node = document.createElement("details");
    const dotnet = recorder();
    details.attach(node, dotnet, false);
    assert.deepEqual(dotnet.calls, []);
    node.open = true;
    node.dispatchEvent(new Event("toggle"));
    node.open = false;
    node.dispatchEvent(new Event("toggle"));
    assert.deepEqual(dotnet.calls, [
        ["OnDetailsToggle", true],
        ["OnDetailsToggle", false],
    ]);
});

test("Details: a reader who opened it before the module loaded is reported", () => {
    const node = document.createElement("details");
    node.open = true;
    const dotnet = recorder();
    details.attach(node, dotnet, false);
    assert.deepEqual(dotnet.calls, [["OnDetailsToggle", true]]);
});

test("Details: a closed one is opened for print and closed again; one the reader had open stays open", () => {
    const closed = document.createElement("details");
    const kept = document.createElement("details");
    kept.open = true;
    const handles = [closed, kept].map((node) => details.attach(node, recorder(), node.open));
    dom.window.dispatchEvent(new Event("beforeprint"));
    assert.equal(closed.open, true);
    dom.window.dispatchEvent(new Event("afterprint"));
    assert.equal(closed.open, false);
    assert.equal(kept.open, true);
    handles.forEach((h) => h.dispose());
});

test("Details: a named group member opened for print leaves the group while printing (P72-T2)", () => {
    const kept = document.createElement("details");
    const closed = document.createElement("details");
    kept.setAttribute("name", "chapters");
    closed.setAttribute("name", "chapters");
    kept.open = true;
    const handles = [kept, closed].map((node) => details.attach(node, recorder(), node.open));
    dom.window.dispatchEvent(new Event("beforeprint"));
    assert.equal(closed.hasAttribute("name"), false);
    assert.deepEqual([kept.open, closed.open], [true, true]);
    dom.window.dispatchEvent(new Event("afterprint"));
    assert.deepEqual([kept.open, closed.open], [true, false]);
    assert.equal(closed.getAttribute("name"), "chapters");
    handles.forEach((h) => h.dispose());
});

const search = await import(`${modules}TextInputWithSearch.razor.js`);
const upload = await import(`${modules}FileUpload.razor.js`);

test("TextInputWithSearch: Enter searches with the field's text and never submits", () => {
    const input = field("lily");
    const dotnet = recorder();
    search.attach(input, dotnet);
    assert.equal(press(input, "Enter").defaultPrevented, true);
    input.value = "";
    assert.equal(press(input, "Enter").defaultPrevented, true);
    assert.deepEqual(dotnet.calls, [
        ["OnEnter", "lily"],
        ["OnEnter", ""],
    ]);
});

test("TextInputWithSearch: Enter that confirms an IME composition does nothing", () => {
    const input = field("にほん");
    const dotnet = recorder();
    search.attach(input, dotnet);
    assert.equal(press(input, "Enter", { isComposing: true }).defaultPrevented, false);
    assert.deepEqual(dotnet.calls, []);
});

test("FileUpload: the button clicks the input until disposed", () => {
    const button = document.createElement("button");
    let clicks = 0;
    const handle = upload.attach(button, { click: () => clicks++ });
    button.click();
    handle.dispose();
    button.click();
    assert.equal(clicks, 1);
});

const video = await import(`${modules}VideoPlayer.razor.js`);
const scrollerBase = await import(`${modules}ScrollerBase.razor.js`);
const visible = await import(`${modules}Visible.razor.js`);

// jsdom has no IntersectionObserver or layout; these report when told to.
const observers = [];
globalThis.IntersectionObserver = class {
    constructor(callback, options) {
        Object.assign(this, { callback, options, targets: [], disconnected: false });
        observers.push(this);
    }
    observe(target) {
        this.targets.push(target);
    }
    disconnect() {
        this.disconnected = true;
    }
};
globalThis.window = dom.window;
globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
globalThis.cancelAnimationFrame = clearTimeout;
const frame = () => new Promise((resolve) => setTimeout(resolve, 5));
const say = (observer, target, isIntersecting) => observer.callback([{ target, isIntersecting }]);

test("VideoPlayer: sets muted, and plays only while in view", async () => {
    const calls = [];
    const node = {
        muted: false,
        play: () => (calls.push("play"), Promise.resolve()),
        pause: () => calls.push("pause"),
    };
    const handle = video.attach(node, true, true);
    assert.equal(node.muted, true);
    const observer = observers.at(-1);
    assert.equal(observer.options.threshold, 0.5);
    say(observer, node, true);
    say(observer, node, false);
    assert.deepEqual(calls, ["play", "pause"]);
    handle.dispose();
    assert.equal(observer.disconnected, true);
});

test("VideoPlayer: without autoplay nothing watches it", () => {
    const before = observers.length;
    video.attach({ muted: false }, false, false);
    assert.equal(observers.length, before);
});

const steps = (top, height = 100) => {
    const root = document.createElement("div");
    root.append(document.createElement("section"), document.createElement("section"));
    root.getBoundingClientRect = () => ({ top, height });
    return root;
};

test("ScrollerBase: reports the step at the offset line, not one that leaves", () => {
    const root = steps(0);
    const dotnet = recorder();
    const handle = scrollerBase.attach(root, dotnet, 0.25, true, false);
    const observer = observers.at(-1);
    assert.equal(observer.options.rootMargin, "-25.00% 0px -75.00% 0px");
    say(observer, root.children[1], true);
    say(observer, root.children[1], false);
    assert.deepEqual(dotnet.calls, [["OnScrollerIndex", 1]]);
    handle.dispose();
});

test("ScrollerBase: progress is kept to 0 to 1, sent once a frame, and only when wanted", async () => {
    const root = steps(-10000000);
    const dotnet = recorder();
    const handle = scrollerBase.attach(root, dotnet, 0.5, false, true);
    assert.deepEqual(dotnet.calls, [["OnScrollerProgress", 1]]);
    root.getBoundingClientRect = () => ({ top: 10000000, height: 100 });
    for (let i = 0; i < 5; i++) dom.window.dispatchEvent(new Event("scroll"));
    await frame();
    assert.deepEqual(dotnet.calls, [
        ["OnScrollerProgress", 1],
        ["OnScrollerProgress", 0],
    ]);
    handle.dispose();
    dotnet.calls.length = 0;
    root.getBoundingClientRect = () => ({ top: -10000000, height: 100 });
    dom.window.dispatchEvent(new Event("scroll"));
    await frame();
    assert.deepEqual(dotnet.calls, []);
    const quiet = recorder();
    scrollerBase.attach(steps(0), quiet, 0.5, false, false).dispose();
    assert.deepEqual(quiet.calls, []);
});

test("ScrollerBase: inside a ScrollerVideo the video follows, with no round trip", () => {
    const wrapper = document.createElement("div");
    wrapper.className = "scroller-video";
    const media = document.createElement("video");
    Object.defineProperty(media, "duration", { value: 100 });
    const root = steps(-10000000);
    wrapper.append(media, root);
    const dotnet = recorder();
    const handle = scrollerBase.attach(root, dotnet, 0.5, false, false);
    assert.equal(media.muted, true);
    assert.equal(media.currentTime, 100);
    assert.deepEqual(dotnet.calls, []);
    handle.dispose();
});

test("Visible: reports on and off, and Once stops at the first sighting", () => {
    const node = document.createElement("div");
    const dotnet = recorder();
    visible.attach(node, dotnet, false, 0.5, "10px");
    const observer = observers.at(-1);
    assert.deepEqual(observer.options, { threshold: 0.5, rootMargin: "10px" });
    say(observer, node, true);
    say(observer, node, false);
    assert.deepEqual(dotnet.calls, [
        ["OnVisibleChange", true],
        ["OnVisibleChange", false],
    ]);
    visible.attach(node, recorder(), true, 0, "0px");
    say(observers.at(-1), node, true);
    assert.equal(observers.at(-1).disconnected, true);
});

test("HorizontalScroller leaves keys in child inputs and composition alone", () => {
    const node = region();
    const field = node.appendChild(document.createElement("input"));
    const handle = scroller.attach(node);
    assert.equal(press(field, "ArrowLeft").defaultPrevented, false);
    assert.equal(press(node, "End", { isComposing: true }).defaultPrevented, false);
    assert.deepEqual(node.scrolls, []);
    handle.dispose();
});
test("HorizontalScroller honours reduced motion", () => {
    const node = region();
    const handle = scroller.attach(node);
    const root = document.documentElement;
    root.dataset.motion = "reduce";
    try {
        let behavior;
        node.scrollTo = (options) => {
            behavior = options.behavior;
        };
        press(node, "Home");
        assert.equal(behavior, "instant");
    } finally {
        delete root.dataset.motion;
        handle.dispose();
    }
});
