// React gaps found porting the SvelteKit compositions to React (tasks.md P96-T42, fixed in P96-T53), in a real browser:
// each is a race between a native listener, a React render and the browser's own handling that jsdom does not have.
import { createElement, useState, type FunctionComponent } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import Combobox from "../components/Combobox";
import Dialog from "../components/Dialog";
import SearchInput from "../components/SearchInput";
import TextAreaInput from "../components/TextAreaInput";

let root: Root | undefined;
let host: HTMLElement | undefined;

function show(page: FunctionComponent): void {
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    flushSync(() => root!.render(createElement(page)));
}

function $(selector: string): HTMLElement {
    const found = document.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`no element matches ${selector}`);
    return found;
}

afterEach(() => {
    vi.unstubAllGlobals();
    root?.unmount();
    host?.remove();
    root = undefined;
    host = undefined;
    (document.activeElement as HTMLElement | null)?.blur();
});

const fruits = ["Apple", "Apricot", "Banana", "Cherry"];

// A consumer that holds the text and the open state and filters the options, with no workaround of its own.
function ComboboxPage() {
    const [value, setValue] = useState("");
    const [open, setOpen] = useState(false);
    const shown = fruits.filter((fruit) => fruit.toLowerCase().includes(value.toLowerCase()));
    return (
        <>
            <Combobox
                label="Fruit"
                value={value}
                onChange={setValue}
                open={open}
                onOpenChange={setOpen}
            >
                {shown.map((fruit) => (
                    <div
                        key={fruit}
                        role="option"
                        aria-selected="false"
                    >
                        {fruit}
                    </div>
                ))}
            </Combobox>
            <output id="value">{value}</output>
        </>
    );
}

test("combobox: the keystroke that opens the list is kept, controlled", async () => {
    show(ComboboxPage);
    const input = $("input[role=combobox]") as HTMLInputElement;
    input.focus();
    await userEvent.keyboard("ap");
    await expect.poll(() => input.value).toBe("ap");
    expect($("#value").textContent).toBe("ap");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelectorAll("[role=option]").length).toBe(2);
});

test("combobox: a whole fill into the closed list is kept", async () => {
    show(ComboboxPage);
    const input = $("input[role=combobox]") as HTMLInputElement;
    await userEvent.fill(input, "cher");
    await expect.poll(() => input.value).toBe("cher");
    expect($("#value").textContent).toBe("cher");
    expect(input.getAttribute("aria-expanded")).toBe("true");
});

function DialogPage({ withReturnFocus = false }: { withReturnFocus?: boolean }) {
    const [open, setOpen] = useState(false);
    const [escapesBehind, setEscapesBehind] = useState(0);
    return (
        <div
            onKeyDown={(event) => {
                // An Escape whose target is outside the dialog: the page behind heard it.
                if (event.key === "Escape" && !(event.target as Element).closest("dialog"))
                    setEscapesBehind((n) => n + 1);
            }}
        >
            <button
                type="button"
                id="opener"
                onClick={() => setOpen(true)}
            >
                Open
            </button>
            <button
                type="button"
                id="elsewhere"
            >
                Elsewhere
            </button>
            <output id="state">{open ? "open" : "closed"}</output>
            <output id="behind">{escapesBehind}</output>
            <Dialog
                label="Confirm"
                open={open}
                onChange={setOpen}
                returnFocus={
                    withReturnFocus ? () => document.getElementById("elsewhere") : undefined
                }
            >
                <button
                    type="button"
                    id="inside"
                >
                    Cancel
                </button>
            </Dialog>
        </div>
    );
}

test("dialog: open takes effect in the same render, so the next Escape is the dialog's", async () => {
    show(() => <DialogPage />);
    $("#opener").focus();
    // The consumer's state changes and React commits it, once: the dialog must be modal and hold focus by then.
    flushSync(() => $("#opener").click());
    const dialog = $("dialog") as HTMLDialogElement;
    expect(dialog.matches(":modal")).toBe(true);
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("#state").textContent).toBe("closed");
    expect(document.querySelector("dialog")).toBeNull();
    expect(document.activeElement).toBe($("#opener"));
});

test("dialog: Enter then Escape at once closes the dialog, and nothing behind it hears the Escape", async () => {
    show(() => <DialogPage />);
    $("#opener").focus();
    await userEvent.keyboard("{Enter}{Escape}");
    await expect.poll(() => $("#state").textContent).toBe("closed");
    expect($("#behind").textContent).toBe("0");
    expect(document.activeElement).toBe($("#opener"));
});

test("dialog: returnFocus sends focus to its target on closing, not to the opener", async () => {
    show(() => <DialogPage withReturnFocus />);
    $("#opener").focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.querySelector("dialog")?.matches(":modal")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("#state").textContent).toBe("closed");
    await expect.poll(() => document.activeElement).toBe($("#elsewhere"));
});

// The Svelte catalog's search-input-escape.browser.ts: natively Firefox does not clear a search field on Escape, and a
// browser that does may still close the dialog on that same key.
function SearchInDialogPage() {
    const [open, setOpen] = useState(true);
    const [query, setQuery] = useState("");
    return (
        <>
            <output id="query">{query}</output>
            <Dialog
                label="Filter"
                open={open}
                onChange={setOpen}
            >
                <SearchInput
                    label="Filter roadmaps"
                    value={query}
                    onChange={setQuery}
                />
            </Dialog>
        </>
    );
}

test("search input in a modal dialog: Escape clears the search first, then closes the dialog", async () => {
    show(SearchInDialogPage);
    const input = $("input[type=search]") as HTMLInputElement;
    input.focus();
    await userEvent.keyboard("ward");
    await expect.poll(() => $("#query").textContent).toBe("ward");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("#query").textContent).toBe("");
    expect(input.value).toBe("");
    expect(($("dialog") as HTMLDialogElement).open).toBe(true);
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector("dialog")).toBeNull();
});

// TextAreaInput's autoResize, as the Svelte catalog's text-area-auto-resize.browser.ts: it grows with the lines typed,
// shrinks back to one row when they are deleted, and grows again when the field gets narrower.
function AutoResizePage() {
    const [value, setValue] = useState("");
    return (
        <div
            id="box"
            style={{ inlineSize: "320px" }}
        >
            <TextAreaInput
                label="Details"
                rows={1}
                autoResize
                value={value}
                onChange={setValue}
                style={{
                    font: "16px/20px monospace",
                    inlineSize: "100%",
                    boxSizing: "border-box",
                    padding: "4px",
                    border: "1px solid",
                }}
            />
        </div>
    );
}

const height = (el: Element) => el.getBoundingClientRect().height;
const settle = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function growsAndShrinks() {
    show(AutoResizePage);
    const field = $("textarea") as HTMLTextAreaElement;
    expect(field.hasAttribute("data-auto-resize")).toBe(true);
    await settle();
    const oneRow = height(field);
    field.focus();
    await userEvent.keyboard("line one{Enter}line two{Enter}line three{Enter}line four");
    await settle();
    expect(height(field)).toBeGreaterThan(oneRow + 40);
    expect(field.scrollHeight).toBeLessThanOrEqual(field.clientHeight + 1);
    await userEvent.clear(field);
    await settle();
    expect(Math.abs(height(field) - oneRow)).toBeLessThanOrEqual(1);
    await userEvent.keyboard("a long line of words that fits in 320 pixels");
    await settle();
    const wide = height(field);
    $("#box").style.inlineSize = "120px";
    await settle();
    await settle();
    expect(height(field)).toBeGreaterThan(wide);
}

test(
    "text area autoResize: grows with the text, shrinks back to one row, and grows when narrower",
    growsAndShrinks,
);

test("text area autoResize: rows stays the smallest height, and the width is left alone", () => {
    const size = (autoResize: boolean, value: string) => {
        show(() => (
            <TextAreaInput
                label="Details"
                rows={5}
                autoResize={autoResize}
                value={value}
            />
        ));
        // show() adds each page after the last.
        const { offsetWidth, offsetHeight } = [...document.querySelectorAll("textarea")].at(-1)!;
        return { offsetWidth, offsetHeight };
    };
    const plain = size(false, "");
    expect(size(true, "one line")).toEqual(plain);
    const grown = size(true, Array(12).fill("line").join("\n"));
    expect(grown.offsetHeight).toBeGreaterThan(plain.offsetHeight + 40);
    expect(grown.offsetWidth).toBe(plain.offsetWidth);
});
