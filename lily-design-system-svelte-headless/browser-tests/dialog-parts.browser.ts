// Dialog parts (tasks.md P96-T21; the Roadmaps tracker, "P0 · Headless and Record Editor — Dialog parts" and "Modal
// keyboard behaviour"). RecordEditor's markup inside a caller-owned Dialog under every reference theme; a TimeoutDialog
// stacked over an invalid, scrolled form; and a dialog whose content loads after it opens. Focus handling and scroll
// stay with the components and the browser, whichever theme is loaded.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { page, userEvent } from "vitest/browser";
import { isTopModal } from "../components/Dialog/modal";
import Parts from "./DialogPartsFixture.svelte";
import Deferred from "./DeferredDialogFixture.svelte";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let app: ReturnType<typeof mount> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(async () => {
    if (app) unmount(app);
    app = undefined;
    style?.remove();
    style = undefined;
    document.body.innerHTML = "";
    await page.viewport(414, 896);
});

function mountParts() {
    const target = document.createElement("div");
    document.body.append(target);
    app = mount(Parts, { target });
    flushSync();
    return app as unknown as { setWarning(value: boolean): void };
}

function mountDeferred() {
    const target = document.createElement("div");
    document.body.append(target);
    app = mount(Deferred, { target });
    flushSync();
    return app as unknown as { finish(ok: boolean): void; setWarning(value: boolean): void };
}

const $ = <T extends Element = HTMLElement>(selector: string) =>
    document.querySelector<T>(selector)!;

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: RecordEditor in a caller-owned Dialog at 320px: a drawn surface, fields that fill it, no sideways scroll",
    async (path) => {
        await page.viewport(320, 640);
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        mountParts();
        $("#opener").click();
        await expect
            .poll(() => document.querySelector<HTMLDialogElement>(".dialog")?.open)
            .toBe(true);
        const dialog = $<HTMLDialogElement>(".dialog");
        const box = dialog.getBoundingClientRect();
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(320);
        expect(getComputedStyle(dialog).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        const field = $(".record-editor-field").getBoundingClientRect();
        const input = $(".record-editor-input").getBoundingClientRect();
        expect(input.width).toBeGreaterThan(field.width - 2);
        expect(input.right).toBeLessThanOrEqual(field.right + 1);
        expect(getComputedStyle($("[data-invalid]")).borderInlineStartStyle).not.toBe("none");
        expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth + 1);
        const dismiss = $("#dismiss").getBoundingClientRect();
        expect(dismiss.width).toBeGreaterThanOrEqual(24);
        expect(dismiss.height).toBeGreaterThanOrEqual(24);
    },
);

test("a stacked warning over an invalid, scrolled form keeps the form, its scroll and its value, and gives focus back", async () => {
    await page.viewport(414, 360);
    style = document.createElement("style");
    style.textContent =
        themes["../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css"];
    document.head.append(style);
    const parts = mountParts();
    const opener = $("#opener");
    opener.focus();
    await userEvent.click(opener);
    await expect.poll(() => document.querySelector<HTMLDialogElement>(".dialog")?.open).toBe(true);
    const dialog = $<HTMLDialogElement>(".dialog");
    const detail = $<HTMLTextAreaElement>("#detail");
    detail.focus();
    await userEvent.keyboard("Testun");
    await expect.poll(() => dialog.scrollTop).toBeGreaterThan(0);
    const scrolled = dialog.scrollTop;

    parts.setWarning(true);
    flushSync();
    const warning = $<HTMLDialogElement>(".timeout-dialog");
    expect(warning.matches(":modal")).toBe(true);
    expect(isTopModal(warning)).toBe(true);
    expect(warning.contains(document.activeElement)).toBe(true);
    expect(dialog.hasAttribute("inert")).toBe(true);
    expect(dialog.scrollTop).toBe(scrolled);

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => warning.open).toBe(false);
    expect(document.activeElement).toBe(detail);
    expect(detail.value).toBe("Testun");
    expect(dialog.hasAttribute("inert")).toBe(false);
    expect(dialog.scrollTop).toBe(scrolled);

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector(".dialog")).toBe(null);
    expect(document.activeElement).toBe(opener);
});

test("deferred content: Escape closes the shell while it loads, and a late answer is dropped", async () => {
    const deferred = mountDeferred();
    const opener = $("#opener");
    await userEvent.click(opener);
    await expect
        .poll(() => document.querySelector<HTMLDialogElement>("#deferred")?.open)
        .toBe(true);
    expect($("#deferred").getAttribute("aria-busy")).toBe("true");
    expect($('[role="status"]').textContent).toContain("Loading");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector("#deferred")).toBe(null);
    expect(document.activeElement).toBe(opener);
    deferred.finish(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
    expect(document.querySelector("#deferred")).toBe(null);
    expect(document.activeElement).toBe(opener);
});

test("deferred content: after a failure Retry loads again and the form takes focus; Close returns to the opener", async () => {
    const deferred = mountDeferred();
    const opener = $("#opener");
    await userEvent.click(opener);
    await expect
        .poll(() => document.querySelector<HTMLDialogElement>("#deferred")?.open)
        .toBe(true);
    deferred.finish(false);
    await expect.poll(() => document.querySelector('[role="alert"]')).not.toBe(null);
    expect($("#deferred").hasAttribute("aria-busy")).toBe(false);
    expect($("#retry").textContent).toBe("Retry");
    expect($("#close-failed").textContent).toBe("Close");

    await userEvent.click($("#retry"));
    await expect.poll(() => document.querySelector('[role="status"]')).not.toBe(null);
    expect($("#deferred").contains(document.activeElement)).toBe(true);
    deferred.finish(false);
    await expect.poll(() => document.querySelector("#close-failed")).not.toBe(null);
    await userEvent.click($("#retry"));
    deferred.finish(true);
    await expect.poll(() => document.activeElement?.id).toBe("product-name");

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector("#deferred")).toBe(null);
    expect(document.activeElement).toBe(opener);
});

test("deferred content: Close after a failure gives focus back to the opener", async () => {
    const deferred = mountDeferred();
    const opener = $("#opener");
    await userEvent.click(opener);
    await expect
        .poll(() => document.querySelector<HTMLDialogElement>("#deferred")?.open)
        .toBe(true);
    deferred.finish(false);
    await expect.poll(() => document.querySelector("#close-failed")).not.toBe(null);
    await userEvent.click($("#close-failed"));
    await expect.poll(() => document.querySelector("#deferred")).toBe(null);
    expect(document.activeElement).toBe(opener);
});

test("deferred content: a form that arrives under a session warning leaves focus in the warning", async () => {
    const deferred = mountDeferred();
    await userEvent.click($("#opener"));
    await expect
        .poll(() => document.querySelector<HTMLDialogElement>("#deferred")?.open)
        .toBe(true);
    deferred.setWarning(true);
    flushSync();
    const warning = $<HTMLDialogElement>(".timeout-dialog");
    expect(warning.contains(document.activeElement)).toBe(true);
    deferred.finish(true);
    await expect.poll(() => document.querySelector("#product-name")).not.toBe(null);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(warning.contains(document.activeElement)).toBe(true);
    await userEvent.click($("#stay"));
    await expect.poll(() => warning.open).toBe(false);
    expect($("#deferred").contains(document.activeElement)).toBe(true);
});
