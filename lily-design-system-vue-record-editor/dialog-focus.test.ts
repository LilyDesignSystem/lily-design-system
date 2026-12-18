// The first focus and the scrolling body, as in Svelte (tasks.md P86-T6): a radio group is entered at its checked radio, a
// hidden input is passed over, and a body that overflows is a named tab stop, watched only while the dialog is open.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { render } from "@testing-library/vue";
import RecordEditorDialog from "./RecordEditorDialog.vue";

const observers = new Set<() => void>();
beforeEach(() =>
    vi.stubGlobal(
        "ResizeObserver",
        class {
            constructor(private readonly callback: () => void) {}
            observe() {
                observers.add(this.callback);
            }
            disconnect() {
                observers.delete(this.callback);
            }
        },
    ),
);
afterEach(() => {
    vi.unstubAllGlobals();
});

test("the checked radio takes focus, and the body is a tab stop only while it overflows and is open", async () => {
    const { container: root, rerender } = render(RecordEditorDialog, {
        props: { heading: "Edit", closeLabel: "Close", open: true },
        slots: {
            default: `<div><input type="hidden" name="id" value="7"><label><input type="radio" name="sex" value="f"> Female</label><label><input type="radio" name="sex" value="m" checked> Male</label></div>`,
        },
    });
    const close = () => rerender({ open: false });
    await vi.waitFor(() => expect((document.activeElement as HTMLInputElement).value).toBe("m"));
    const body = root.querySelector<HTMLElement>(".record-editor-dialog-body")!;
    expect([observers.size, body.hasAttribute("tabindex")]).toEqual([1, false]);
    Object.defineProperty(body, "scrollHeight", { configurable: true, value: 900 });
    for (const run of observers) run();
    expect([body.tabIndex, body.getAttribute("role")]).toEqual([0, "region"]);
    expect(body.getAttribute("aria-labelledby")).toBe(root.querySelector("h2")!.id);
    await close();
    expect(observers.size).toBe(0);
});
