// A long form in a modal, with a confirmation above it (tasks.md P85-T18). The stylesheet under test is the one in the
// recipe's own comment, so a change there that breaks the layout fails here.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { page, userEvent } from "vitest/browser";
import recipe from "../../recipes/dialog/form-with-confirmation.html?raw";
import Fixture from "./FormWithConfirmationFixture.svelte";

let mounted: object | undefined;
let style: HTMLStyleElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

const css = recipe.match(/\/\* Stylesheet \*\/([\s\S]*?)\/\* End of stylesheet \*\//)![1];
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;
const field = (n: number) =>
    document.querySelector<HTMLInputElement>(`input[aria-label="Field ${n}"]`)!;
const form = () => document.querySelector<HTMLDialogElement>("dialog.dialog");
const question = () => document.querySelector<HTMLDialogElement>("dialog.alert-dialog");
const body = () => document.querySelector<HTMLElement>(".dialog-body")!;

async function open(width: number, height: number) {
    await page.viewport(width, height);
    style = document.head.appendChild(document.createElement("style"));
    style.textContent = css;
    mounted = mount(Fixture, { target: document.body });
    flushSync();
    button("Edit").focus();
    await userEvent.keyboard("{Enter}");
    expect(form()!.matches(":modal")).toBe(true);
}

/** Whether all of an element is inside the window. */
function inView(el: Element): boolean {
    const box = el.getBoundingClientRect();
    return box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth;
}

test("only the fields scroll: the heading and the buttons stay in view", async () => {
    await open(800, 600);
    expect(body().scrollHeight).toBeGreaterThan(body().clientHeight);
    expect(form()!.scrollHeight).toBeLessThanOrEqual(form()!.clientHeight);
    field(20).focus();
    // WebKit scrolls to a focused control a frame later.
    await expect.poll(() => body().scrollTop).toBeGreaterThan(0);
    for (const el of [document.querySelector("#edit-heading")!, button("Cancel"), field(20)])
        await expect.poll(() => inView(el)).toBe(true);
});

test("on a short, narrow screen the whole dialog scrolls, and every control can be reached", async () => {
    await open(320, 256);
    expect(getComputedStyle(body()).overflowY).toBe("visible");
    expect(form()!.scrollHeight).toBeGreaterThan(form()!.clientHeight);
    expect(form()!.scrollWidth).toBeLessThanOrEqual(form()!.clientWidth);
    for (const el of [field(20), button("Cancel"), field(1)]) {
        el.focus();
        await expect.poll(() => inView(el)).toBe(true);
    }
});

test("nothing typed: Escape closes the form without asking", async () => {
    await open(800, 600);
    await userEvent.keyboard("{Escape}");
    await expect.poll(form).toBe(null);
    expect(question()).toBe(null);
    expect(document.activeElement).toBe(button("Edit"));
});

test("keep editing, or Escape, closes the question alone and gives back focus, text and scroll", async () => {
    await open(800, 600);
    field(15).focus();
    await userEvent.keyboard("abc");
    const scrolled = body().scrollTop;
    expect(scrolled).toBeGreaterThan(0);
    for (const answer of ["{Enter}", "{Escape}"]) {
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => question()?.matches(":modal")).toBe(true);
        expect(document.activeElement).toBe(button("Keep editing"));
        await userEvent.keyboard(answer);
        await expect.poll(question).toBe(null);
        expect(form()!.matches(":modal")).toBe(true);
        expect(document.activeElement).toBe(field(15));
        expect(field(15).value).toBe("abc");
        expect(body().scrollTop).toBe(scrolled);
    }
});

test("discard closes both, and focus goes to the button that opened the form", async () => {
    await open(800, 600);
    field(1).focus();
    await userEvent.keyboard("abc");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => question()?.matches(":modal")).toBe(true);
    button("Discard changes").focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.querySelector("dialog")).toBe(null);
    expect(document.activeElement).toBe(button("Edit"));
});
