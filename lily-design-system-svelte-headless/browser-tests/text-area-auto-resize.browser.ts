// TextAreaInput's autoResize in a real browser (the Roadmaps tracker, tasks.md P87-T16): it grows with pasted lines, shrinks
// back to one row when they are deleted, and grows again when the field gets narrower. Each engine takes whichever path it
// has: CSS field-sizing, or the script fallback.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import TextAreaInput from "../components/TextAreaInput/TextAreaInput.svelte";

let mounted: Record<string, unknown> | undefined;
let box: HTMLDivElement | undefined;

afterEach(() => {
    vi.unstubAllGlobals();
    if (mounted) unmount(mounted);
    mounted = undefined;
    box?.remove();
});

const height = (el: Element) => el.getBoundingClientRect().height;
const settle = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function growsAndShrinks() {
    box = document.createElement("div");
    box.style.inlineSize = "320px";
    document.body.append(box);
    mounted = mount(TextAreaInput, {
        target: box,
        props: {
            label: "Details",
            rows: 1,
            autoResize: true,
            style: "font: 16px/20px monospace; inline-size: 100%; box-sizing: border-box; padding: 4px; border: 1px solid",
        },
    });
    flushSync();
    const field = box.querySelector("textarea")!;
    await settle();
    const oneRow = height(field);
    field.focus();
    await userEvent.keyboard("line one{Enter}line two{Enter}line three{Enter}line four");
    await settle();
    const fourRows = height(field);
    expect(fourRows).toBeGreaterThan(oneRow + 40);
    expect(field.scrollHeight).toBeLessThanOrEqual(field.clientHeight + 1);
    await userEvent.clear(field);
    await settle();
    expect(Math.abs(height(field) - oneRow)).toBeLessThanOrEqual(1);
    await userEvent.keyboard("a long line of words that fits in 320 pixels");
    await settle();
    const wide = height(field);
    box.style.inlineSize = "120px";
    await settle();
    await settle();
    expect(height(field)).toBeGreaterThan(wide);
}

test("grows with the text, shrinks back to one row, and grows when narrower", growsAndShrinks);

// The detail editor's case (tasks.md P96-T26; the Roadmaps tracker, "Trial TextAreaInput in the detail editor"): text
// pasted in as a block, then deleted line by line with Backspace, not cleared at once, and a one-row field is one row
// again. Only the script path: it is the one Roadmaps' ResizeObserver fallback stands in for.
test("without field-sizing, pasted lines deleted with Backspace leave one row again", async () => {
    const real = globalThis.CSS;
    vi.stubGlobal("CSS", {
        supports: (property: string, value?: string) =>
            property === "field-sizing" ? false : real.supports(property, value as string),
    });
    box = document.createElement("div");
    box.style.inlineSize = "320px";
    document.body.append(box);
    mounted = mount(TextAreaInput, {
        target: box,
        props: {
            label: "Manylion",
            rows: 1,
            autoResize: true,
            style: "font: 16px/20px monospace; inline-size: 100%; box-sizing: border-box; padding: 4px; border: 1px solid",
        },
    });
    flushSync();
    const field = box.querySelector("textarea")!;
    await settle();
    const oneRow = height(field);
    expect(field.style.getPropertyValue("field-sizing")).toBe("");
    // A paste is one input event carrying several lines.
    await userEvent.fill(field, "Cam un\nCam dau\nCam tri");
    await settle();
    expect(height(field)).toBeGreaterThan(oneRow + 30);
    expect(field.scrollHeight).toBeLessThanOrEqual(field.clientHeight + 1);
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    // Delete the last two lines, "Cam dau" and "Cam tri" with their line breaks: 16 characters.
    await userEvent.keyboard("{Backspace>16/}");
    await settle();
    expect(field.value).toBe("Cam un");
    expect(Math.abs(height(field) - oneRow)).toBeLessThanOrEqual(1);
    expect(field.style.height).toMatch(/px$/);
});

test("the script fallback does the same where field-sizing is missing", async () => {
    const real = globalThis.CSS;
    vi.stubGlobal("CSS", {
        supports: (property: string, value?: string) =>
            property === "field-sizing" ? false : real.supports(property, value as string),
    });
    await growsAndShrinks();
    expect(document.querySelector("textarea")!.style.height).toMatch(/px$/);
});
