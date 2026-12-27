// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { createEditPress } from "./edit-press";

describe("edit-press (tasks.md P89-T1c)", () => {
    let host: HTMLElement;
    let button: HTMLElement;
    let outside: HTMLElement;
    let log: string[];
    let stop: () => void;
    let press: ReturnType<typeof createEditPress>;
    const fire = (el: EventTarget, type: string) =>
        el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
    const save = () => void log.push("save");

    beforeEach(() => {
        vi.useFakeTimers();
        document.body.innerHTML = "<div id='host'><button>B</button></div><p>outside</p>";
        host = document.getElementById("host")!;
        button = host.querySelector("button")!;
        outside = document.querySelector("p")!;
        log = [];
        button.addEventListener("click", () => log.push("click"));
        press = createEditPress();
        stop = press.watch(host);
    });
    afterEach(() => {
        stop();
        vi.useRealTimers();
    });

    test("leaving by keyboard, or by a press elsewhere on the page, saves at once", () => {
        press.left(save);
        expect(log).toEqual(["save"]);
        fire(outside, "mousedown");
        press.left(save);
        expect(log).toEqual(["save", "save"]);
    });

    test("a press in the component holds the save until just before the control hears its click", () => {
        fire(button, "mousedown");
        press.left(save);
        expect(log).toEqual([]);
        fire(button, "mouseup");
        expect(log).toEqual([]);
        fire(button, "click");
        expect(log).toEqual(["save", "click"]);
        vi.runAllTimers();
        expect(log).toEqual(["save", "click"]); // once
    });

    test("the save is told which click ended the press, and that none did", () => {
        const told: (EventTarget | null | undefined)[] = [];
        const tell = (click?: Event) => void told.push(click?.target);
        fire(button, "mousedown");
        press.left(tell);
        fire(button, "mouseup");
        fire(button, "click");
        fire(button, "mousedown");
        press.left(tell);
        fire(outside, "mouseup");
        vi.runAllTimers();
        press.left(tell);
        expect(told).toEqual([button, undefined, undefined]);
    });

    test("a click still reaches a control that the save takes off the page", () => {
        fire(button, "mousedown");
        press.left(() => {
            save();
            host.replaceChildren();
        });
        fire(button, "mouseup");
        fire(button, "click");
        expect(log).toEqual(["save", "click"]);
    });

    test.each(["mouseup", "dragstart", "contextmenu"])(
        "a press that ends with %s and no click saves straight after",
        (type) => {
            fire(button, "mousedown");
            press.left(save);
            fire(outside, type);
            expect(log).toEqual([]);
            vi.runAllTimers();
            expect(log).toEqual(["save"]);
            press.left(save); // the press is over
            expect(log).toEqual(["save", "save"]);
        },
    );

    test("a press that does not leave the editor saves nothing", () => {
        fire(button, "mousedown");
        fire(button, "mouseup");
        fire(button, "click");
        vi.runAllTimers();
        expect(log).toEqual(["click"]);
    });

    test("a component that goes away saves what was waiting, and listens to nothing any more", () => {
        const added = vi.spyOn(document, "addEventListener");
        fire(button, "mousedown");
        press.left(save);
        stop();
        expect(log).toEqual(["save"]);
        vi.runAllTimers();
        expect(log).toEqual(["save"]);
        const listening = added.mock.calls.length;
        expect(listening).toBe(3);
        fire(button, "mousedown");
        expect(added.mock.calls.length).toBe(listening);
        press.left(save);
        expect(log).toEqual(["save", "save"]);
        added.mockRestore();
    });
});
