import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    TextSizePicker,
    initialSize,
    sizeName,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
} from "./text-size-picker.js";

// Ensure the custom element is registered exactly once for the suite.
if (typeof customElements !== "undefined" && !customElements.get("text-size-picker")) {
    customElements.define("text-size-picker", TextSizePicker);
}

const SIZES = ["small", "medium", "large", "x-large"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

function resetRoot(): void {
    document.documentElement.removeAttribute("data-text-size");
}

function mount(attrs: Record<string, string>): TextSizePicker {
    const el = document.createElement("text-size-picker") as TextSizePicker;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.appendChild(el);
    return el;
}

function button(): HTMLButtonElement {
    return document.body.querySelector<HTMLButtonElement>(".text-size-picker-button")!;
}

function list(): HTMLUListElement {
    return document.body.querySelector<HTMLUListElement>(".text-size-picker-list")!;
}

function options(): HTMLLIElement[] {
    return [...document.body.querySelectorAll<HTMLLIElement>(".text-size-picker-option")];
}

function hiddenInput(): HTMLInputElement {
    return document.body.querySelector<HTMLInputElement>('input[type="hidden"]')!;
}

function press(el: Element, key: string): void {
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

function click(el: Element): void {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

/** Open the listbox and click the option for `slug`. */
function pick(slug: string, sizes: string[] = SIZES): void {
    click(button());
    click(options()[sizes.indexOf(slug)]);
}

beforeEach(() => {
    resetRoot();
    document.body.replaceChildren();
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    resetRoot();
    document.body.replaceChildren();
});

describe("<text-size-picker> — pure helpers", () => {
    // sizeName is the exported mirror of theme-picker's themeName.
    test("sizeName title-cases a single-word slug", () => {
        expect(sizeName("small")).toBe("Small");
    });

    test("sizeName title-cases every hyphen-separated word", () => {
        expect(sizeName("x-large")).toBe("X Large");
        expect(sizeName("extra-extra-large")).toBe("Extra Extra Large");
    });

    test("sizeName leaves an empty slug empty", () => {
        expect(sizeName("")).toBe("");
    });
});

describe("<text-size-picker> — markup contract (§7.1–§7.5)", () => {
    test("§7.1 renders a div root containing a button that controls a listbox", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        const root = document.body.querySelector("div.text-size-picker")!;
        expect(root.tagName).toBe("DIV");
        const btn = button();
        expect(btn.tagName).toBe("BUTTON");
        expect(btn.getAttribute("type")).toBe("button");
        expect(btn.getAttribute("aria-haspopup")).toBe("listbox");
        expect(btn.getAttribute("aria-expanded")).toBe("false");
        const listId = btn.getAttribute("aria-controls");
        expect(listId).toBeTruthy();
        expect(document.getElementById(listId!)?.getAttribute("role")).toBe("listbox");
        expect(document.getElementById(listId!)).toBe(list());
    });

    test("§7.1 the button renders the default 'A' SVG icon, hidden from assistive tech", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        const icon = document.body.querySelector<SVGElement>(".text-size-picker-icon")!;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("path")).toBeTruthy();
        expect(icon.closest("button")).toBe(button());
    });

    test("§7.1 no native <select> is rendered any more", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        expect(document.body.querySelector("select")).toBeNull();
        expect(document.body.querySelector("option")).toBeNull();
    });

    test("§7.2 aria-label names the button and the listbox", async () => {
        mount({ label: "Choose text size", sizes: SIZES.join(",") });
        await flush();
        expect(button().getAttribute("aria-label")).toBe("Choose text size");
        expect(list().getAttribute("aria-label")).toBe("Choose text size");
    });

    test("§7.3 one option per size; the hidden input carries the supplied name and value", async () => {
        mount({ label: "Text size", sizes: SIZES.join(","), name: "scale" });
        await flush();
        expect(options().length).toBe(SIZES.length);
        expect(hiddenInput().name).toBe("scale");
        expect(hiddenInput().value).toBe("medium");
    });

    test("§7.4 the listbox is hidden until the button is activated", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(list().getAttribute("tabindex")).toBe("-1");
        click(button());
        expect(list().hasAttribute("hidden")).toBe(false);
        expect(button().getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 the active size is the aria-selected option", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        click(button());
        const selected = document.body.querySelectorAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].textContent?.trim()).toBe("Medium");
    });

    test("§7.4 clicking an option selects it, applies it, and closes the listbox", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        pick("x-large");
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(button().getAttribute("aria-expanded")).toBe("false");
        expect(hiddenInput().value).toBe("x-large");
    });

    test("§7.5 default labels title-case the slug (no 'default' string)", async () => {
        mount({ label: "Text size", sizes: "small,x-large" });
        await flush();
        const text = document.body.textContent ?? "";
        expect(text).toContain("Small");
        expect(text).toContain("X Large");
        expect(text).not.toMatch(/default/i);
    });

    test("§7.5 sizeLabels override the default title-case label", async () => {
        mount({
            label: "Text size",
            sizes: "small,large",
            "size-labels": JSON.stringify({ small: "Compact", large: "Comfortable" }),
        });
        await flush();
        const text = document.body.textContent ?? "";
        expect(text).toContain("Compact");
        expect(text).toContain("Comfortable");
    });

    test("§7.5 labelFor delegates to sizeName so there is one title-casing rule", async () => {
        const el = mount({
            label: "Text size",
            sizes: "x-large",
            "size-labels": JSON.stringify({ small: "Compact" }),
        });
        await flush();
        // Unmapped slug → sizeName. Mapped slug → the override.
        expect(el.labelFor("x-large")).toBe(sizeName("x-large"));
        expect(el.labelFor("x-large")).toBe("X Large");
        expect(el.labelFor("small")).toBe("Compact");
    });
});

describe("<text-size-picker> — application (§7.6–§7.11)", () => {
    test("§7.6 default initial value is 'medium' when present in sizes", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("medium");
    });

    test("§7.6 default initial value falls back to sizes[0] when 'medium' is absent", async () => {
        mount({ label: "Text size", sizes: "small,large" });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("small");
    });

    test("§7.7 sets data-text-size on documentElement", async () => {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("medium");
    });

    test("§7.8 selecting an option updates data-text-size and fires textsizechange", async () => {
        const onChange = vi.fn();
        const el = mount({ label: "Text size", sizes: SIZES.join(",") });
        el.addEventListener("textsizechange", (e) => {
            onChange((e as CustomEvent<{ size: string }>).detail.size);
        });
        await flush();
        pick("x-large");
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
        expect(onChange).toHaveBeenLastCalledWith("x-large");
    });

    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        const first = mount({
            label: "Text size",
            sizes: SIZES.join(","),
            "storage-key": "lily-text-size",
        });
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBeNull();
        pick("large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
    });

    test("§7.9 persists to localStorage and reads back on a fresh mount", async () => {
        const first = mount({
            label: "Text size",
            sizes: SIZES.join(","),
            "storage-key": "lily-text-size",
        });
        await flush();
        pick("large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
        first.remove();
        resetRoot();

        mount({
            label: "Text size",
            sizes: SIZES.join(","),
            "storage-key": "lily-text-size",
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("large");
    });

    test("§7.10 a supplied non-empty value attribute wins over storage and defaults", async () => {
        localStorage.setItem("lily-text-size", "x-large");
        mount({
            label: "Text size",
            sizes: SIZES.join(","),
            value: "small",
            "storage-key": "lily-text-size",
            "default-value": "large",
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("small");
    });

    test("§7.11 a custom target receives data-text-size", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        const el = document.createElement("text-size-picker") as TextSizePicker;
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", SIZES.join(","));
        el.setAttribute("default-value", "large");
        el.target = target;
        document.body.appendChild(el);
        await flush();
        expect(target.getAttribute("data-text-size")).toBe("large");
        // Document root must remain untouched.
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
        target.remove();
    });
});

describe("<text-size-picker> — element shape + property API (§7.12–§7.13)", () => {
    test("§7.12 element survives a re-render with its id/data-* intact", async () => {
        const el = mount({ label: "Text size", sizes: SIZES.join(",") });
        el.id = "ts";
        el.setAttribute("data-testid", "ts");
        await flush();
        // Force a re-render by changing sizes.
        el.setAttribute("sizes", "small,large");
        await flush();
        expect(document.getElementById("ts")).toBe(el);
        expect(el.getAttribute("data-testid")).toBe("ts");
        expect(el.querySelectorAll(".text-size-picker-option").length).toBe(2);
    });

    test("§7.12 the consumer class is appended to the root class hook", async () => {
        mount({ label: "Text size", sizes: SIZES.join(","), class: "my-sizer" });
        await flush();
        const root = document.body.querySelector("div.text-size-picker")!;
        expect(root.className).toBe("text-size-picker my-sizer");
    });

    test("§7.13 setting el.sizes as an array mirrors the CSV attribute and re-renders", async () => {
        const el = mount({ label: "Text size", sizes: "small,large" });
        await flush();
        el.sizes = ["small", "medium", "large"];
        await flush();
        expect(el.getAttribute("sizes")).toBe("small,medium,large");
        expect(el.querySelectorAll(".text-size-picker-option").length).toBe(3);
    });

    test("§7.13 setting el.sizeLabels as an object mirrors the JSON attribute and re-renders", async () => {
        const el = mount({ label: "Text size", sizes: "small,large" });
        await flush();
        el.sizeLabels = { small: "Compact", large: "Comfortable" };
        await flush();
        expect(el.getAttribute("size-labels")).toBe(
            JSON.stringify({ small: "Compact", large: "Comfortable" }),
        );
        const text = document.body.textContent ?? "";
        expect(text).toContain("Compact");
    });

    test("§7.13 list and option ids are unique across instances", async () => {
        mount({ label: "A", sizes: "small,large" });
        mount({ label: "B", sizes: "small,large" });
        await flush();
        const ids = options().map((o) => o.id);
        expect(new Set(ids).size).toBe(ids.length);
        const listIds = [...document.body.querySelectorAll(".text-size-picker-list")].map(
            (l) => l.id,
        );
        expect(new Set(listIds).size).toBe(2);
    });
});

describe("<text-size-picker> — keyboard contract (APG listbox, §7.14–§7.18)", () => {
    async function openWith(key: string): Promise<void> {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        await flush();
        press(button(), key);
    }

    test("§7.14 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            await openWith(key);
            expect(list().hasAttribute("hidden")).toBe(false);
            document.body.replaceChildren();
        }
    });

    test("§7.14 opening moves focus to the listbox and activates the selected option", async () => {
        await openWith("ArrowDown");
        expect(document.activeElement).toBe(list());
        // "medium" is the resolved initial value, index 1.
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[1].id);
        expect(options()[1].hasAttribute("data-active")).toBe(true);
    });

    test("§7.14 ArrowUp opens with the last option active", async () => {
        await openWith("ArrowUp");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[SIZES.length - 1].id);
    });

    test("§7.15 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        await openWith("ArrowDown");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[1].id);
        press(list(), "ArrowUp");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
        // Clamp at the top.
        press(list(), "ArrowUp");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
        // Clamp at the bottom.
        for (let i = 0; i < SIZES.length + 2; i++) press(list(), "ArrowDown");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[SIZES.length - 1].id);
    });

    test("§7.15 Home and End jump to the first and last option", async () => {
        await openWith("ArrowDown");
        press(list(), "End");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[SIZES.length - 1].id);
        press(list(), "Home");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("§7.16 Enter selects the active option, applies it, closes, and refocuses the button", async () => {
        await openWith("ArrowDown");
        press(list(), "ArrowDown");
        press(list(), "Enter");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(button().getAttribute("aria-expanded")).toBe("false");
        // medium (index 1) → ArrowDown → large (index 2).
        expect(document.documentElement.dataset.textSize).toBe("large");
        expect(document.activeElement).toBe(button());
        expect(list().hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("§7.16 Space also selects the active option", async () => {
        await openWith("ArrowDown");
        press(list(), "End");
        press(list(), " ");
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
        expect(list().hasAttribute("hidden")).toBe(true);
    });

    test("§7.17 Escape closes without changing the size and refocuses the button", async () => {
        await openWith("ArrowDown");
        press(list(), "ArrowDown");
        press(list(), "Escape");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset.textSize).toBe("medium");
        expect(document.activeElement).toBe(button());
    });

    test("§7.17 Tab closes the list; the hardening contract (§7.20) moves focus to the button first", async () => {
        await openWith("ArrowDown");
        press(list(), "Tab");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
    });

    test("§7.18 typeahead moves the active descendant by label prefix", async () => {
        await openWith("ArrowDown");
        press(list(), "s");
        // "Small" is index 0 in SIZES.
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("§7.18 a click outside the root closes the listbox", async () => {
        await openWith("ArrowDown");
        expect(list().hasAttribute("hidden")).toBe(false);
        click(document.body);
        expect(list().hasAttribute("hidden")).toBe(true);
    });
});

describe("<text-size-picker> — custom rendering by subclass (§7.19)", () => {
    class GlyphlessTextSizePicker extends TextSizePicker {
        renderButtonContent(): Node {
            const span = document.createElement("span");
            span.setAttribute("data-testid", "custom");
            span.setAttribute("data-open", String(this.open));
            span.setAttribute("data-value", this.value);
            span.setAttribute("data-label-x-large", this.labelFor("x-large"));
            span.textContent = "custom glyph";
            return span;
        }
    }
    if (!customElements.get("glyphless-text-size-picker")) {
        customElements.define("glyphless-text-size-picker", GlyphlessTextSizePicker);
    }

    test("§7.19 renderButtonContent replaces the glyph and keeps the aria wiring", async () => {
        const el = document.createElement("glyphless-text-size-picker") as GlyphlessTextSizePicker;
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", SIZES.join(","));
        el.setAttribute("value", "large");
        document.body.appendChild(el);
        await flush();

        const custom = el.querySelector<HTMLElement>('[data-testid="custom"]')!;
        expect(custom.closest("button")?.className).toBe("text-size-picker-button");
        expect(el.querySelector(".text-size-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-value")).toBe("large");
        expect(custom.getAttribute("data-label-x-large")).toBe("X Large");

        // The button/listbox structure and aria wiring are untouched.
        const btn = el.querySelector<HTMLButtonElement>(".text-size-picker-button")!;
        expect(btn.getAttribute("aria-haspopup")).toBe("listbox");
        expect(btn.getAttribute("aria-label")).toBe("Text size");
        expect(el.querySelector(`#${btn.getAttribute("aria-controls")}`)).not.toBeNull();
    });

    test("§7.19 renderButtonContent re-runs when value or open changes", async () => {
        const el = document.createElement("glyphless-text-size-picker") as GlyphlessTextSizePicker;
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", SIZES.join(","));
        document.body.appendChild(el);
        await flush();
        const read = (attr: string) =>
            el.querySelector('[data-testid="custom"]')!.getAttribute(attr);

        expect(read("data-value")).toBe("medium");

        // A value change must refresh the button content, mirroring the
        // reactive `children` snippet in the other frameworks.
        el.value = "x-large";
        await flush();
        expect(read("data-value")).toBe("x-large");

        // So must opening the listbox.
        el.openList();
        expect(read("data-open")).toBe("true");
        el.closeList();
        expect(read("data-open")).toBe("false");
    });

    test("§7.19 a subclass still fires textsizechange through the base lifecycle", async () => {
        const el = document.createElement("glyphless-text-size-picker") as GlyphlessTextSizePicker;
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", SIZES.join(","));
        document.body.appendChild(el);
        await flush();
        let detail: { size: string } | undefined;
        el.addEventListener("textsizechange", (e) => {
            detail = (e as CustomEvent<{ size: string }>).detail;
        });
        el.value = "large";
        expect(detail).toEqual({ size: "large" });
    });
});

describe("<text-size-picker> — accessibility hardening (§7.20–§7.23; canonical Svelte §7.14–§7.17)", () => {
    async function openPicker(sizes: string[] = SIZES, extra: Record<string, string> = {}) {
        mount({ label: "Text size", sizes: sizes.join(","), ...extra });
        await flush();
        click(button());
        await flush();
        return { button: button(), list: list() };
    }

    const active = (listEl: HTMLElement) =>
        listEl.querySelector("[data-active]")?.textContent?.trim();

    test("§7.20 Tab from the open list puts focus on the button before closing", async () => {
        const { button: btn, list: listEl } = await openPicker();
        expect(document.activeElement).toBe(listEl);
        press(listEl, "Tab");
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(btn);
        expect(listEl.hasAttribute("hidden")).toBe(true);
    });

    test("§7.21 a repeated typeahead character cycles through its matches", async () => {
        const { list: listEl } = await openPicker(["d1", "d2", "d3", "m"], {
            "size-labels": JSON.stringify({
                d1: "Dark",
                d2: "Dim",
                d3: "Dracula",
                m: "Light",
            }),
            "default-value": "m",
        });
        press(listEl, "d");
        expect(active(listEl)).toBe("Dark");
        press(listEl, "d");
        expect(active(listEl)).toBe("Dim");
        press(listEl, "d");
        expect(active(listEl)).toBe("Dracula");
    });

    test("§7.22 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `s${String(i).padStart(2, "0")}`);
        const { list: listEl } = await openPicker(many);
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("S10");
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("S20");
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("S24");
        press(listEl, "PageUp");
        expect(active(listEl)).toBe("S14");
    });

    test("§7.23 an empty list opens without aria-activedescendant", async () => {
        const { list: listEl } = await openPicker([]);
        expect(listEl.hasAttribute("hidden")).toBe(false);
        expect(listEl.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("TextSizePicker — idempotent apply (§7.24)", () => {
    test("§7.24 a listener that mirrors the value back does not re-enter apply", async () => {
        // Built by hand, not via mount(): the listener has to be attached
        // before the element connects, because connecting applies the
        // initial size.
        const el = document.createElement("text-size-picker") as TextSizePicker;
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", SIZES.join(","));
        let calls = 0;
        el.addEventListener("textsizechange", (event) => {
            calls += 1;
            if (calls > 50) return; // stop a runaway before the stack blows
            // The natural consumer reflex: keep app state and the element
            // in step. `setAttribute` fires attributeChangedCallback even
            // when the value is unchanged, so without the guard this
            // recurses forever.
            el.setAttribute("value", (event as CustomEvent).detail.size);
        });
        document.body.appendChild(el);
        await flush();
        expect(calls).toBe(1);

        pick("large");
        await flush();
        expect(calls).toBe(2);
        expect(el.getAttribute("value")).toBe("large");
        expect(button().getAttribute("aria-expanded")).toBe("false");
        expect(list().hasAttribute("hidden")).toBe(true);

        el.remove();
    });
});

describe("pointer open survives the button content swap (regression)", () => {
    // Same defect family as theme-picker: opening replaceChildren()s the
    // button content, detaching the clicked icon span mid-event; the
    // document click handler must judge by composedPath(), not by
    // containment of the (now detached) target.
    test("clicking the icon span opens and STAYS open", async () => {
        const el = document.createElement("text-size-picker");
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", "small,medium,large");
        document.body.appendChild(el);
        try {
            const icon = el.querySelector(".text-size-picker-icon") as HTMLElement;
            icon.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
            await Promise.resolve();
            const button = el.querySelector(".text-size-picker-button")!;
            expect(button.getAttribute("aria-expanded")).toBe("true");
            expect(el.querySelector(".text-size-picker-list")!.hasAttribute("hidden")).toBe(false);
        } finally {
            el.remove();
        }
    });
});

describe("<text-size-picker> — tooltip (§7.25–§7.31)", () => {
    function setup() {
        mount({ label: "Text size", sizes: SIZES.join(",") });
        const btn = document.body.querySelector<HTMLButtonElement>(".text-size-picker-button")!;
        const tip = document.body.querySelector<HTMLElement>(".text-size-picker-tooltip")!;
        return { btn, tip };
    }
    const fire = (el: Element, type: string): void => {
        el.dispatchEvent(new MouseEvent(type, { bubbles: false }));
    };

    test("§7.25 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { btn, tip } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe(btn.getAttribute("aria-label"));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toMatch(/-tooltip$/);
        expect(btn.hasAttribute("aria-describedby")).toBe(false);
        expect(btn.nextElementSibling).toBe(tip);
    });

    test("§7.25 the tooltip text follows a label change", () => {
        setup();
        const el = document.body.querySelector<HTMLElement>("text-size-picker")!;
        el.setAttribute("label", "Renamed");
        const t2 = document.body.querySelector<HTMLElement>(".text-size-picker-tooltip")!;
        expect(t2.textContent).toBe("Renamed");
    });

    test("§7.26 pointer over the button shows it; leaving hides it", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(btn, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 it stays visible while the pointer is over the tooltip itself", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        fire(btn, "mouseleave");
        fire(tip, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.28 keyboard focus shows it; blur hides it", () => {
        const { btn, tip } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(btn, "matches").mockImplementation((q) => q === ":focus-visible");
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(false);
        btn.blur();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.28 mouse-induced focus (not :focus-visible) does not show it", () => {
        const { btn, tip } = setup();
        vi.spyOn(btn, "matches").mockReturnValue(false);
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.29 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        btn.focus();
        btn.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(btn);
        fire(btn, "mouseleave");
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.30 it is never shown while the listbox is open", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        btn.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, composed: true }),
        );
        expect(btn.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.31 pointer hover alone shows it; Escape on document.body or another element dismisses it without moving focus", () => {
        const { btn, tip } = setup();
        const other = document.createElement("input");
        document.body.appendChild(other);
        other.focus();
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(document.activeElement).toBe(other);
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        // Dismissal resets on re-entry; Escape from another element works too.
        fire(btn, "mouseleave");
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        other.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("§7.31 the document Escape listener exists only while the tooltip is visible (no leak, no double-add)", () => {
        const { btn, tip } = setup();
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const keydownCalls = (spy: typeof add) => spy.mock.calls.filter((c) => c[0] === "keydown");
        fire(btn, "mouseenter");
        fire(tip, "mouseenter"); // a second show trigger must not add again
        expect(keydownCalls(add).length).toBe(1);
        fire(btn, "mouseleave");
        expect(keydownCalls(remove).length).toBe(0); // still hovering the tooltip
        fire(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(keydownCalls(remove).length).toBe(1);
        expect(keydownCalls(remove)[0][1]).toBe(keydownCalls(add)[0][1]);
        // Showing again re-adds exactly once more; disconnecting removes it.
        fire(btn, "mouseenter");
        expect(keydownCalls(add).length).toBe(2);
        document.body.querySelector("text-size-picker")!.remove();
        expect(keydownCalls(remove).length).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("<text-size-picker> — open state and disabled", () => {
    function make(
        attrs: Record<string, string> = {},
    ): HTMLElement & { open: boolean; disabled: boolean; onOpenChange?: (o: boolean) => void } {
        const el = document.createElement("text-size-picker") as HTMLElement & {
            open: boolean;
            disabled: boolean;
            onOpenChange?: (o: boolean) => void;
        };
        el.setAttribute("label", "Text size");
        el.setAttribute("sizes", "small,medium,large");
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        document.body.appendChild(el);
        return el;
    }
    const button = (el: HTMLElement) =>
        el.querySelector<HTMLButtonElement>(".text-size-picker-button")!;
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

    test("the open attribute starts the popup open without an openchange", async () => {
        const events: boolean[] = [];
        document.addEventListener(
            "openchange",
            (e) => events.push((e as CustomEvent<boolean>).detail),
            { once: true },
        );
        const el = make({ open: "" });
        await settle();
        expect(button(el).getAttribute("aria-expanded")).toBe("true");
        expect(el.open).toBe(true);
        expect(events).toEqual([]);
    });

    test("openchange and onOpenChange report each open and close by the user", async () => {
        const el = make();
        const events: boolean[] = [];
        const calls: boolean[] = [];
        el.addEventListener("openchange", (e) => events.push((e as CustomEvent<boolean>).detail));
        el.onOpenChange = (o) => calls.push(o);
        button(el).click();
        await settle();
        button(el).click();
        await settle();
        expect(events).toEqual([true, false]);
        expect(calls).toEqual([true, false]);
    });

    test("the open property opens and closes the popup, reports it, and does not move focus", async () => {
        const el = make();
        const events: boolean[] = [];
        el.addEventListener("openchange", (e) => events.push((e as CustomEvent<boolean>).detail));
        const before = document.activeElement;
        el.open = true;
        await settle();
        expect(button(el).getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(before);
        el.open = false;
        await settle();
        expect(button(el).getAttribute("aria-expanded")).toBe("false");
        expect(events).toEqual([true, false]);
    });

    test("disabled disables the button and it cannot open", async () => {
        const el = make({ disabled: "" });
        const events: boolean[] = [];
        el.addEventListener("openchange", (e) => events.push((e as CustomEvent<boolean>).detail));
        expect(button(el).disabled).toBe(true);
        button(el).click();
        el.open = true;
        await settle();
        expect(button(el).getAttribute("aria-expanded")).toBe("false");
        expect(events).toEqual([]);
    });

    test("disabling closes an open popup; disabled plus open starts closed", async () => {
        const el = make({ open: "" });
        await settle();
        el.disabled = true;
        await settle();
        expect(button(el).disabled).toBe(true);
        expect(button(el).getAttribute("aria-expanded")).toBe("false");
        document.body.innerHTML = "";
        const other = make({ open: "", disabled: "" });
        await settle();
        expect(button(other).getAttribute("aria-expanded")).toBe("false");
    });
});

describe("<text-size-picker> — user-chosen small text (tasks.md P96-T40)", () => {
    const root = () => document.documentElement.getAttribute("data-text-size");

    test("the scale goes down to three user-chosen steps after smallest", () => {
        expect(TEXT_SIZE_STEPS.slice(-4)).toEqual(["smallest", "tiny", "tinier", "tiniest"]);
        expect(TEXT_SIZE_STEPS).toHaveLength(10);
        expect(USER_CHOSEN_SIZES).toEqual(["tiny", "tinier", "tiniest"]);
    });

    test("a person can choose the smallest step, and it is kept for the next visit", async () => {
        const sizes = [...TEXT_SIZE_STEPS];
        mount({ label: "Text size", sizes: sizes.join(","), "storage-key": "lily-text-size" });
        await flush();
        pick("tiniest", sizes);
        await flush();
        expect(root()).toBe("tiniest");
        expect(localStorage.getItem("lily-text-size")).toBe("tiniest");
        document.body.replaceChildren();
        resetRoot();
        mount({ label: "Text size", sizes: sizes.join(","), "storage-key": "lily-text-size" });
        await flush();
        expect(root()).toBe("tiniest");
    });

    test("is never the default: with nothing chosen, the fallback skips the user-chosen steps", async () => {
        // Listed smallest first, so the old fallback (sizes[0]) would have picked "tiniest".
        mount({ label: "Text size", sizes: "tiniest,tinier,tiny,smallest,large" });
        await flush();
        expect(root()).toBe("smallest");
        expect(localStorage.length).toBe(0);
    });

    test("'normal' is the default when the scale has no 'medium'", async () => {
        mount({ label: "Text size", sizes: [...TEXT_SIZE_STEPS].reverse().join(",") });
        await flush();
        expect(root()).toBe("normal");
    });

    test("a scale of user-chosen steps only applies nothing, so the browser's own size stays", async () => {
        mount({ label: "Text size", sizes: "tiny,tinier" });
        await flush();
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
    });

    test("an author's default-value among the user-chosen steps is refused, and nothing is applied", async () => {
        const errors: unknown[] = [];
        const onError = (event: ErrorEvent) => {
            errors.push(event.error);
            event.preventDefault();
        };
        window.addEventListener("error", onError);
        const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
        try {
            mount({
                label: "Text size",
                sizes: TEXT_SIZE_STEPS.join(","),
                "default-value": "tiny",
            });
            await flush();
        } finally {
            window.removeEventListener("error", onError);
            quiet.mockRestore();
        }
        expect(errors[0]).toBeInstanceOf(RangeError);
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
        expect(() => initialSize([...TEXT_SIZE_STEPS], "tiniest")).toThrow(/below 1rem/);
        expect(initialSize([...TEXT_SIZE_STEPS], "smallest")).toBe("smallest");
    });

    test("the defaultValue property refuses a user-chosen step", () => {
        const el = document.createElement("text-size-picker") as TextSizePicker;
        expect(() => {
            el.defaultValue = "tinier";
        }).toThrow(RangeError);
        expect(el.hasAttribute("default-value")).toBe(false);
        el.defaultValue = "smallest";
        expect(el.getAttribute("default-value")).toBe("smallest");
    });

    test("a value of a user-chosen step is the person's own and is applied", async () => {
        mount({ label: "Text size", sizes: TEXT_SIZE_STEPS.join(","), value: "tinier" });
        await flush();
        expect(root()).toBe("tinier");
    });

    test("the step names come from the consumer, never built in", async () => {
        mount({
            label: "Text size",
            sizes: TEXT_SIZE_STEPS.join(","),
            "size-labels": JSON.stringify({
                tiny: "bach iawn",
                tinier: "llai iawn",
                tiniest: "lleiaf oll",
            }),
        });
        await flush();
        const names = options().map((o) => o.textContent?.trim());
        expect(names.slice(-3)).toEqual(["bach iawn", "llai iawn", "lleiaf oll"]);
    });
});
