// focusInitial's checked radio and hidden inputs, and the focusable scrolling body (tasks.md P86-T6).
import { describe, expect, test, vi } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import RecordEditorDialog from "./RecordEditorDialog.svelte";

const open = (html: string) =>
    render(RecordEditorDialog, {
        props: {
            heading: "Edit patient",
            closeLabel: "Close",
            open: true,
            onrequestclose: vi.fn(),
            children: createRawSnippet(() => ({ render: () => `<div>${html}</div>` })),
        },
    });

const runObservers = () => {
    for (const observer of (
        globalThis as unknown as { resizeObservers: Set<{ callback: () => void }> }
    ).resizeObservers)
        observer.callback();
};

describe("first focus", () => {
    test("a radio group is entered at its checked radio", async () => {
        open(
            `<fieldset><legend>Sex</legend>
              <label><input type="radio" name="sex" value="f"> Female</label>
              <label><input type="radio" name="sex" value="m" checked> Male</label></fieldset>`,
        );
        await vi.waitFor(() =>
            expect((document.activeElement as HTMLInputElement).value).toBe("m"),
        );
    });

    test("with no checked radio, the first radio", async () => {
        open(
            `<label><input type="radio" name="sex" value="f"> Female</label>
              <label><input type="radio" name="sex" value="m"> Male</label>`,
        );
        await vi.waitFor(() =>
            expect((document.activeElement as HTMLInputElement).value).toBe("f"),
        );
    });

    test("a closed section is entered at its summary, an open one at its field", async () => {
        const { unmount } = open(
            `<details><summary id="s">Person</summary><input id="n"></details><input id="after">`,
        );
        await vi.waitFor(() => expect(document.activeElement?.id).toBe("s"));
        unmount();
        // The summary comes first in an open section too: it is the first thing the person can use.
        open(`<fieldset><legend>Person</legend><input id="n"></fieldset>`);
        await vi.waitFor(() => expect(document.activeElement?.id).toBe("n"));
    });

    test("a hidden input is passed over", async () => {
        open(`<input type="hidden" name="id" value="7"><label for="n">Name</label><input id="n">`);
        await vi.waitFor(() => expect(document.activeElement?.id).toBe("n"));
    });
});

describe("a scrolling body", () => {
    test("is a tab stop and a region named by the heading only while it overflows", async () => {
        const { container } = open("<p>A long summary with no controls.</p>");
        await tick();
        const body = container.querySelector(".record-editor-dialog-body") as HTMLElement;
        expect(body.hasAttribute("tabindex")).toBe(false);
        expect(body.hasAttribute("role")).toBe(false);

        Object.defineProperty(body, "scrollHeight", { configurable: true, value: 900 });
        Object.defineProperty(body, "clientHeight", { configurable: true, value: 300 });
        runObservers();
        expect(body.tabIndex).toBe(0);
        expect(body.getAttribute("role")).toBe("region");
        expect(body.getAttribute("aria-labelledby")).toBe(container.querySelector("h2")!.id);
        expect(body.hasAttribute("data-scrollable")).toBe(true);

        Object.defineProperty(body, "scrollHeight", { configurable: true, value: 300 });
        runObservers();
        expect(body.hasAttribute("tabindex")).toBe(false);
        expect(body.hasAttribute("role")).toBe(false);
        expect(body.hasAttribute("aria-labelledby")).toBe(false);
        expect(body.hasAttribute("data-scrollable")).toBe(false);
    });

    test("a body that scrolls sideways counts too", async () => {
        const { container } = open("<p>Wide</p>");
        await tick();
        const body = container.querySelector(".record-editor-dialog-body") as HTMLElement;
        Object.defineProperty(body, "scrollWidth", { configurable: true, value: 900 });
        Object.defineProperty(body, "clientWidth", { configurable: true, value: 300 });
        runObservers();
        expect(body.tabIndex).toBe(0);
    });

    test("the first focus is still the first field, not the body", async () => {
        const { container } = open(`<label for="n">Name</label><input id="n">`);
        const body = container.querySelector(".record-editor-dialog-body") as HTMLElement;
        Object.defineProperty(body, "scrollHeight", { configurable: true, value: 900 });
        Object.defineProperty(body, "clientHeight", { configurable: true, value: 300 });
        runObservers();
        await vi.waitFor(() => expect(document.activeElement?.id).toBe("n"));
    });

    test("closing disconnects the observer", async () => {
        const observers = (globalThis as unknown as { resizeObservers: Set<unknown> })
            .resizeObservers;
        const { unmount } = open("<p>Text</p>");
        await tick();
        const before = observers.size;
        expect(before).toBeGreaterThan(0);
        unmount();
        expect(observers.size).toBe(before - 1);
    });
});
