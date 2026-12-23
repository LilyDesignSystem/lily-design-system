// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { startButtonTimer } from "./timer-fieldset";

afterEach(() => document.body.replaceChildren());

function mount(html: string, unavailable = false) {
    document.body.innerHTML = html;
    const button = document.querySelector("button")!;
    const events: string[] = [];
    const start = vi.fn((duration: number, disabled: boolean) => {
        events.push(disabled ? "disabled" : "start " + duration);
        return () => events.push("stop");
    });
    const detach = startButtonTimer(button, 2, unavailable, start);
    return { button, events, detach };
}

test("nested disabled fieldsets restart the timer only after both are enabled", async () => {
    const { events, detach } = mount(
        "<fieldset disabled><fieldset><button></button></fieldset></fieldset>",
    );
    const [outer, inner] = document.querySelectorAll("fieldset");
    inner.disabled = true;
    await Promise.resolve();
    outer.disabled = false;
    await Promise.resolve();
    expect(events).toEqual(["disabled"]);
    inner.disabled = false;
    await Promise.resolve();
    expect(events).toEqual(["disabled", "stop", "start 2"]);
    outer.disabled = true;
    await Promise.resolve();
    detach();
    outer.disabled = false;
    await Promise.resolve();
    expect(events).toEqual(["disabled", "stop", "start 2", "stop", "disabled", "stop"]);
});

test("the first legend exempts its button from its own disabled fieldset", async () => {
    const { events, detach } = mount(
        "<fieldset disabled><legend><button></button></legend></fieldset>",
    );
    document.querySelector("fieldset")!.disabled = false;
    await Promise.resolve();
    detach();
    expect(events).toEqual(["start 2", "stop"]);
});

test("replacing the first legend changes inherited availability without a disabled attribute edit", async () => {
    const { events, detach } = mount(
        "<fieldset disabled><legend><button></button></legend></fieldset>",
    );
    const group = document.querySelector("fieldset")!;
    const legend = document.createElement("legend");
    group.prepend(legend);
    await Promise.resolve();
    expect(events).toEqual(["start 2", "stop", "disabled"]);
    legend.remove();
    await Promise.resolve();
    detach();
    expect(events).toEqual(["start 2", "stop", "disabled", "stop", "start 2", "stop"]);
});

test("enabling an ancestor cannot override a button's own disabled state", async () => {
    const { events, detach } = mount("<fieldset disabled><button></button></fieldset>", true);
    document.querySelector("fieldset")!.disabled = false;
    await Promise.resolve();
    detach();
    expect(events).toEqual(["disabled", "stop"]);
});

test("a standalone button still releases its timer on detach", () => {
    const { events, detach } = mount("<button></button>");
    detach();
    expect(events).toEqual(["start 2", "stop"]);
});
