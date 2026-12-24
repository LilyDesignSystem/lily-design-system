// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. The separator also reports Alpine change and commit events.
import { expect, it } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const separator = () => document.querySelector('[role="separator"]');

async function setup() {
    await mount("splitter");
    const commits = [];
    separator().addEventListener("lily:commit", (e) => commits.push(e.detail.value));
    // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
    separator().setPointerCapture = () => {};
    const parent = separator().parentElement;
    parent.getBoundingClientRect = () => ({
        left: 100,
        top: 0,
        width: 200,
        height: 100,
        right: 300,
        bottom: 100,
    });
    return commits;
}
const pointer = (type, init) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init });
    Object.defineProperty(event, "pointerId", { value: init.pointerId ?? 1 });
    separator().dispatchEvent(event);
};

it("a key press that moves it commits once", async () => {
    const commits = await setup();
    separator().dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    await tick();
    separator().dispatchEvent(
        new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    expect(commits).toEqual([51]);
});

it("a drag follows the pointer and commits once at its end; cancel and lost capture end it too", async () => {
    const commits = await setup();
    pointer("pointerdown", { pointerId: 1, clientX: 150 });
    pointer("pointermove", { pointerId: 2, clientX: 250 }); // another pointer: ignored
    pointer("pointermove", { pointerId: 1, clientX: 160 }); // 30%
    await tick();
    expect(separator().getAttribute("aria-valuenow")).toBe("30");
    pointer("pointerup", { pointerId: 2 });
    pointer("pointerup", { pointerId: 1 });
    pointer("pointercancel", { pointerId: 1 }); // after the end: nothing
    expect(commits).toEqual([30]);
    pointer("pointerdown", { pointerId: 3, clientX: 160 });
    pointer("pointercancel", { pointerId: 3 }); // moved nothing: no commit
    pointer("pointerdown", { pointerId: 4, clientX: 160 });
    pointer("pointermove", { pointerId: 4, clientX: 200 }); // 50%
    pointer("lostpointercapture", { pointerId: 4 });
    expect(commits).toEqual([30, 50]);
    pointer("pointerdown", { pointerId: 5, button: 2, clientX: 100 }); // not the main button
    pointer("pointermove", { pointerId: 5, clientX: 120 });
    await tick();
    expect(separator().getAttribute("aria-valuenow")).toBe("50");
});

it("clamps initial values and collapses once per Enter press", async () => {
    await mount(
        "splitter",
        snippet("splitter").replace("50, 'vertical'", "120, 'vertical', 10, 80"),
    );
    const bar = separator();
    const values = [];
    bar.addEventListener("lily:commit", (event) => values.push(event.detail.value));
    const enter = (repeat = false) =>
        bar.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", repeat, bubbles: true, cancelable: true }),
        );
    expect(bar.getAttribute("aria-valuenow")).toBe("80");
    enter();
    enter(true);
    await tick();
    expect(bar.getAttribute("aria-valuenow")).toBe("10");
    enter();
    await tick();
    expect(values).toEqual([10, 80]);
});
it("leaves canceled and composing keys alone and blocks both methods when disabled", async () => {
    const commits = await setup();
    const bar = separator();
    const arrow = (opts) =>
        new KeyboardEvent("keydown", {
            key: "ArrowRight",
            bubbles: true,
            cancelable: true,
            ...opts,
        });
    const event = arrow();
    event.preventDefault();
    bar.dispatchEvent(event);
    bar.dispatchEvent(arrow({ isComposing: true }));
    bar.setAttribute("aria-disabled", "true");
    bar.dispatchEvent(arrow());
    pointer("pointerdown", { clientX: 100 });
    pointer("pointermove", { clientX: 250 });
    pointer("pointerup", { clientX: 250 });
    await tick();
    expect(commits).toEqual([]);
    expect(bar.getAttribute("aria-valuenow")).toBe("50");
});
it("releases capture on teardown without committing an unfinished drag", async () => {
    const commits = await setup();
    const bar = separator();
    let released;
    bar.hasPointerCapture = () => true;
    bar.releasePointerCapture = (id) => {
        released = id;
    };
    pointer("pointerdown", { pointerId: 12, clientX: 100 });
    bar.parentElement.remove();
    await tick();
    expect(released).toBe(12);
    expect(commits).toEqual([]);
});
