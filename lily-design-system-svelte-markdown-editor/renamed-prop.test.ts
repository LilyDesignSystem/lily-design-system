// `labels` became `messages` (tasks.md P87-T5). A page that still passes `labels` is told so in development (P99-T17): the prop
// used to land on the root element, and the controls lost their names in silence.
import { render } from "@testing-library/svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import MarkdownEditor from "./MarkdownEditor.svelte";
import { resetDevWarnings } from "./dev-warning";

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

const renameWarnings = () =>
    warn.mock.calls
        .map((call: unknown[]) => String(call[0]))
        .filter((text: string) => text.includes("now called"));

/** Some components need `messages` and throw without it; the warning has to come first. */
function mount(props: Record<string, unknown>) {
    try {
        render(MarkdownEditor, { props: props as never });
    } catch {
        // expected where `messages` is required
    }
}

const base = {
    label: "Example",
    columns: [],
    rows: [],
    cards: [],
    events: [],
    tasks: [],
    fields: [],
};

test("the old prop name, labels, is reported once and names the new one", () => {
    mount({ ...base, labels: { search: "Search" } });
    mount({ ...base, labels: { search: "Search" } });
    expect(renameWarnings()).toEqual([
        "[Lily] MarkdownEditor ignores labels: the prop is now called messages. Rename it.",
    ]);
});

test("without labels nothing is reported", () => {
    mount(base);
    expect(renameWarnings()).toEqual([]);
});
