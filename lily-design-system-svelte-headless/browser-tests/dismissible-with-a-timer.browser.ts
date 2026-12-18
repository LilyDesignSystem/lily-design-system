// Feedback with a timer that waits for the reader (tasks.md P85-T12). The script and the stylesheet under test are the ones in
// the recipe's own comment, so a fault there fails here.
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import recipe from "../../recipes/toast/dismissible-with-a-timer.html?raw";
import light from "../../themes/light.css?raw";
import Fixture from "./DismissibleToastFixture.svelte";

type DismissAfter = (message: Element, ms: number, dismiss: () => void) => () => void;
const part = (name: string) =>
    recipe.match(
        new RegExp(`/\\* ${name} \\*/([\\s\\S]*?)/\\* End of ${name.toLowerCase()} \\*/`),
    )![1];
const MS = 400;

let dismissAfter: DismissAfter;
let mounted: object | undefined;
let hidden = false;

beforeAll(async () => {
    const source = `data:text/javascript,${encodeURIComponent(part("Script"))}`;
    ({ dismissAfter } = await import(/* @vite-ignore */ source));
});

beforeEach(() => {
    hidden = false;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    mounted = mount(Fixture, { target: document.body, props: { dismissAfter, ms: MS } });
    flushSync();
});

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    Reflect.deleteProperty(document, "hidden");
    document.head.querySelectorAll("style[data-test]").forEach((style) => style.remove());
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;
const texts = () => [...document.querySelectorAll(".toast p")].map((el) => el.textContent);
const dismissButtons = () => document.querySelectorAll<HTMLButtonElement>(".toast button");
const longerThanTheTimer = () => new Promise((resolve) => setTimeout(resolve, MS * 2));

test("a confirmation goes by itself, a warning stays, and the region is there throughout", async () => {
    const region = document.querySelector(".sonner")!;
    expect(region.getAttribute("aria-live")).toBe("polite");
    await userEvent.click(button("Send"));
    await userEvent.click(button("Save"));
    expect(texts()).toEqual(["Not sent", "Saved"]);
    // One live region, so each message is read once.
    expect(region.querySelectorAll("[role], [aria-live]")).toHaveLength(0);
    await expect.poll(texts).toEqual(["Not sent"]);
    await longerThanTheTimer();
    expect(texts()).toEqual(["Not sent"]);
    expect(document.querySelector(".sonner")).toBe(region);
});

test("the pointer on the message holds it, and the time starts again when it leaves", async () => {
    await userEvent.click(button("Save"));
    await userEvent.hover(document.querySelector(".toast p")!);
    await longerThanTheTimer();
    expect(texts()).toEqual(["Saved"]);
    await userEvent.hover(button("Send"));
    expect(texts()).toEqual(["Saved"]);
    await expect.poll(texts).toEqual([]);
});

test("focus inside the message holds it", async () => {
    await userEvent.click(button("Save"));
    dismissButtons()[0].focus();
    await longerThanTheTimer();
    expect(texts()).toEqual(["Saved"]);
    button("Send").focus();
    await expect.poll(texts).toEqual([]);
    expect(document.activeElement).toBe(button("Send"));
});

test("a hidden tab holds it", async () => {
    const turn = (value: boolean) => {
        hidden = value;
        document.dispatchEvent(new Event("visibilitychange"));
    };
    await userEvent.click(button("Save"));
    turn(true);
    await longerThanTheTimer();
    expect(texts()).toEqual(["Saved"]);
    turn(false);
    await expect.poll(texts).toEqual([]);
});

test("dismissed with the keyboard, focus goes to the next message, then back to the control", async () => {
    for (const name of ["Send", "Send", "Send"]) await userEvent.click(button(name));
    dismissButtons()[1].focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(dismissButtons()[1]);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(dismissButtons()[0]);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(button("Save"));
    expect(texts()).toEqual([]);
});

test("nothing is left listening once the message has gone", async () => {
    const signals: AbortSignal[] = [];
    const add = document.addEventListener.bind(document);
    vi.spyOn(document, "addEventListener").mockImplementation((type: string, ...rest) => {
        const [, options] = rest;
        if (type === "visibilitychange" && typeof options === "object" && options.signal)
            signals.push(options.signal);
        (add as (...all: unknown[]) => void)(type, ...rest);
    });
    await userEvent.click(button("Save"));
    expect(signals.map((signal) => signal.aborted)).toEqual([false]);
    await expect.poll(texts).toEqual([]);
    expect(signals.map((signal) => signal.aborted)).toEqual([true]);
});

test("in the theme, the empty region draws no box and a long message fits a narrow screen", () => {
    for (const css of [light, part("Stylesheet")]) {
        const style = document.head.appendChild(document.createElement("style"));
        style.dataset.test = "";
        style.textContent = css;
    }
    const region = document.querySelector<HTMLElement>(".sonner")!;
    expect(region.getBoundingClientRect().height).toBe(0);
    document.body.style.inlineSize = "288px";
    button("Send").click();
    flushSync();
    document.querySelector(".toast p")!.textContent =
        "Two people could not be told about the change of time. Try again later.";
    const toast = document.querySelector<HTMLElement>(".toast")!;
    expect(toast.scrollWidth).toBeLessThanOrEqual(toast.clientWidth);
    document.body.removeAttribute("style");
});
