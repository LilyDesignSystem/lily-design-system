import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    TextSizePicker,
    TextSizePickerIcon,
    nextTextSizePickerId,
    initialSize,
    sizeName,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
} from "./text-size-picker.component";

const SIZES = ["small", "medium", "large", "x-large"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

function resetRoot(): void {
    document.documentElement.removeAttribute("data-text-size");
}

/** Fixtures created by a test, destroyed after it so listeners unwind. */
let fixtures: ComponentFixture<unknown>[] = [];

/** Create + render a TextSizePicker with the supplied inputs. */
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TextSizePicker> {
    const fixture = TestBed.createComponent(TextSizePicker);
    fixture.componentRef.setInput("label", "Text size");
    fixture.componentRef.setInput("sizes", SIZES);
    for (const [key, value] of Object.entries(inputs)) {
        fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    fixtures.push(fixture);
    return fixture;
}

/** Mount, let the initial-value effect settle, and re-render. */
async function mountSettled(
    inputs: Record<string, unknown> = {},
): Promise<ComponentFixture<TextSizePicker>> {
    const fixture = mount(inputs);
    await flush();
    fixture.detectChanges();
    return fixture;
}

function q<T extends Element>(fixture: ComponentFixture<unknown>, sel: string): T {
    return fixture.nativeElement.querySelector(sel) as T;
}

function button(fixture: ComponentFixture<unknown>): HTMLButtonElement {
    return q<HTMLButtonElement>(fixture, ".text-size-picker-button");
}

function list(fixture: ComponentFixture<unknown>): HTMLUListElement {
    return q<HTMLUListElement>(fixture, ".text-size-picker-list");
}

function options(fixture: ComponentFixture<unknown>): HTMLLIElement[] {
    return Array.from(
        fixture.nativeElement.querySelectorAll(".text-size-picker-option"),
    ) as HTMLLIElement[];
}

/** Dispatch a bubbling keydown and re-render. */
function press(fixture: ComponentFixture<unknown>, target: HTMLElement, key: string): void {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    fixture.detectChanges();
}

/** Click an element and re-render. */
function click(fixture: ComponentFixture<unknown>, target: HTMLElement): void {
    target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    fixture.detectChanges();
}

/** Open the listbox and click the option for `slug`. */
async function pick(
    fixture: ComponentFixture<unknown>,
    slug: string,
    sizes: string[] = SIZES,
): Promise<void> {
    click(fixture, button(fixture));
    click(fixture, options(fixture)[sizes.indexOf(slug)]);
    await flush();
    fixture.detectChanges();
}

beforeEach(() => {
    resetRoot();
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    for (const fixture of fixtures) fixture.destroy();
    fixtures = [];
    resetRoot();
});

describe("TextSizePicker — markup contract (§4.2, §7.1–§7.5)", () => {
    test("§7.1 renders a button that controls a listbox", () => {
        const fixture = mount();
        const btn = button(fixture);
        expect(btn.tagName).toBe("BUTTON");
        expect(btn.getAttribute("type")).toBe("button");
        expect(btn.getAttribute("aria-haspopup")).toBe("listbox");
        expect(btn.getAttribute("aria-expanded")).toBe("false");
        const listId = btn.getAttribute("aria-controls");
        expect(listId).toBeTruthy();
        expect(list(fixture).id).toBe(listId);
        expect(list(fixture).getAttribute("role")).toBe("listbox");
    });

    test("§7.1 the root is a div carrying the class hook", () => {
        const fixture = mount({ className: "extra" });
        const root = q<HTMLElement>(fixture, ".text-size-picker");
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("text-size-picker")).toBe(true);
        expect(root.classList.contains("extra")).toBe(true);
    });

    test("§7.1 the button renders the default 'A' SVG icon, hidden from assistive tech", () => {
        const fixture = mount();
        const icon = q<SVGElement>(fixture, ".text-size-picker-icon");
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("path")).toBeTruthy();
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        const fixture = mount({ label: "Choose text size" });
        expect(button(fixture).getAttribute("aria-label")).toBe("Choose text size");
        expect(list(fixture).getAttribute("aria-label")).toBe("Choose text size");
    });

    test("§7.3 one option per size; the hidden input carries the supplied name", async () => {
        const fixture = await mountSettled({ name: "scale" });
        expect(options(fixture).length).toBe(SIZES.length);
        const hidden = q<HTMLInputElement>(fixture, 'input[type="hidden"]');
        expect(hidden.name).toBe("scale");
        expect(hidden.value).toBe("medium");
    });

    test("§7.3 name defaults to text-size", async () => {
        const fixture = await mountSettled();
        expect(q<HTMLInputElement>(fixture, 'input[type="hidden"]').name).toBe("text-size");
    });

    test("§7.3 option ids are unique per instance", () => {
        const a = mount();
        const b = mount();
        const idsA = options(a).map((o) => o.id);
        const idsB = options(b).map((o) => o.id);
        expect(new Set([...idsA, ...idsB]).size).toBe(idsA.length + idsB.length);
        expect(idsA.every((id) => id.length > 0)).toBe(true);
    });

    test("§7.3 nextTextSizePickerId is a monotonic counter, not random", () => {
        const first = nextTextSizePickerId();
        const second = nextTextSizePickerId();
        expect(first).toMatch(/^text-size-picker-\d+$/);
        expect(second).not.toBe(first);
    });

    test("§7.4 the listbox is hidden until the button is activated", () => {
        const fixture = mount();
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(false);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 clicking the button again closes the listbox", () => {
        const fixture = mount();
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(false);
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
    });

    test("§7.4 the active size is the aria-selected option", async () => {
        const fixture = await mountSettled();
        click(fixture, button(fixture));
        const selected = fixture.nativeElement.querySelectorAll(
            '[role="option"][aria-selected="true"]',
        ) as NodeListOf<HTMLElement>;
        expect(selected.length).toBe(1);
        expect(selected[0].textContent?.trim()).toBe("Medium");
    });

    test("§7.4 the active option carries data-active while open", () => {
        const fixture = mount();
        click(fixture, button(fixture));
        const active = fixture.nativeElement.querySelectorAll(
            ".text-size-picker-option[data-active]",
        ) as NodeListOf<HTMLElement>;
        expect(active.length).toBe(1);
    });

    test("§7.4 aria-activedescendant is absent while the listbox is closed", () => {
        const fixture = mount();
        expect(list(fixture).hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("§7.5 default labels title-case the slug", () => {
        const fixture = mount({ sizes: ["small", "x-large"] });
        const text = (fixture.nativeElement.textContent ?? "") as string;
        expect(text).toMatch(/Small/);
        expect(text).toMatch(/X Large/);
    });

    test("§7.5 sizeLabels override the default title-case label", () => {
        const fixture = mount({
            sizes: ["small", "large"],
            sizeLabels: { small: "Compact", large: "Comfortable" },
        });
        const text = (fixture.nativeElement.textContent ?? "") as string;
        expect(text).toMatch(/Compact/);
        expect(text).toMatch(/Comfortable/);
    });
});

describe("TextSizePicker — keyboard contract (APG listbox, §7.18–§7.22)", () => {
    async function openWith(key: string): Promise<ComponentFixture<TextSizePicker>> {
        const fixture = await mountSettled();
        press(fixture, button(fixture), key);
        await flush();
        fixture.detectChanges();
        return fixture;
    }

    test("§7.18 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            const fixture = await openWith(key);
            expect(list(fixture).hasAttribute("hidden")).toBe(false);
            expect(button(fixture).getAttribute("aria-expanded")).toBe("true");
        }
    });

    test("§7.18 opening puts the active descendant on the selected size", async () => {
        const fixture = await openWith("ArrowDown");
        // "medium" resolves as the initial size, so it is index 1.
        expect(list(fixture).getAttribute("aria-activedescendant")).toBe(
            list(fixture).children[1].id,
        );
    });

    test("§7.18 ArrowUp opens with the last option active", async () => {
        const fixture = await openWith("ArrowUp");
        expect(list(fixture).getAttribute("aria-activedescendant")).toBe(
            list(fixture).children[SIZES.length - 1].id,
        );
    });

    test("§7.18 opening moves focus to the listbox", async () => {
        const fixture = await openWith("ArrowDown");
        expect(document.activeElement).toBe(list(fixture));
    });

    test("§7.19 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[1].id);
        press(fixture, ul, "ArrowDown");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[2].id);
        press(fixture, ul, "ArrowUp");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[1].id);
        press(fixture, ul, "ArrowUp");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
        // Clamps at the top rather than wrapping.
        press(fixture, ul, "ArrowUp");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
    });

    test("§7.19 ArrowDown clamps at the last option", async () => {
        const fixture = await openWith("ArrowUp");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[SIZES.length - 1].id);
    });

    test("§7.19 Home and End jump to the first and last option", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "End");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[SIZES.length - 1].id);
        press(fixture, ul, "Home");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
    });

    test("§7.20 Enter selects the active option, applies it, and closes", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        press(fixture, ul, "Enter");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.dataset["textSize"]).toBe("large");
    });

    test("§7.20 Enter returns focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        press(fixture, list(fixture), "Enter");
        await flush();
        fixture.detectChanges();
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.20 Space selects the active option and closes", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "End");
        press(fixture, ul, " ");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset["textSize"]).toBe("x-large");
    });

    test("§7.21 Escape closes without changing the size", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "End");
        press(fixture, ul, "Escape");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset["textSize"]).toBe("medium");
    });

    test("§7.21 Escape returns focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        press(fixture, list(fixture), "Escape");
        await flush();
        fixture.detectChanges();
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.21 Tab closes after handing focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "Tab");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        // Focus sits on the button — not pulled back after the fact, but
        // placed there before the list hides, so the browser's default Tab
        // proceeds from the picker's position (see §7.14).
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.22 typeahead moves the active descendant by label prefix", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "l");
        // "Large" is index 2 in SIZES.
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[2].id);
    });

    test("§7.22 typeahead matches the rendered label, not the slug", async () => {
        const fixture = await mountSettled({
            sizeLabels: { "x-large": "Huge" },
        });
        press(fixture, button(fixture), "ArrowDown");
        await flush();
        fixture.detectChanges();
        const ul = list(fixture);
        press(fixture, ul, "h");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[3].id);
    });

    test("§7.22 the typeahead buffer resets after the 500 ms pause", async () => {
        vi.useFakeTimers();
        try {
            const fixture = mount();
            press(fixture, button(fixture), "ArrowDown");
            const ul = list(fixture);
            press(fixture, ul, "l");
            expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[2].id);
            // Without a reset, "l" + "x" would match nothing; after the pause
            // the buffer is empty so "x" alone matches "X Large".
            vi.advanceTimersByTime(600);
            press(fixture, ul, "x");
            expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[3].id);
        } finally {
            vi.useRealTimers();
        }
    });

    test("§7.22 clicking an option selects it, applies it, and closes the listbox", async () => {
        const fixture = await mountSettled();
        await pick(fixture, "x-large");
        expect(document.documentElement.dataset["textSize"]).toBe("x-large");
        // A pointer selection closes, exactly as Enter does. The asymmetry
        // would be invisible to a consumer reading the DOM: a stale
        // aria-expanded over a hidden list makes every later click miss the
        // options.
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
    });

    test("§7.22 clicking outside the root closes the listbox", async () => {
        const fixture = await mountSettled();
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(false);
        document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        fixture.detectChanges();
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
    });
});

describe("TextSizePicker — size application (§5, §7.6–§7.11)", () => {
    test("§7.6 default initial value is 'medium' when present in sizes", async () => {
        await mountSettled();
        expect(document.documentElement.dataset["textSize"]).toBe("medium");
    });

    test("§7.6 default initial value falls back to sizes[0] when 'medium' is absent", async () => {
        await mountSettled({ sizes: ["small", "large", "x-large"] });
        expect(document.documentElement.dataset["textSize"]).toBe("small");
    });

    test("§7.7 sets data-text-size on documentElement", async () => {
        await mountSettled({ defaultValue: "large" });
        expect(document.documentElement.getAttribute("data-text-size")).toBe("large");
    });

    test("§7.8 selecting an option updates data-text-size and emits sizeChange", async () => {
        const fixture = await mountSettled();
        const onChange = vi.fn();
        fixture.componentInstance.sizeChange.subscribe(onChange);
        await pick(fixture, "x-large");
        expect(document.documentElement.dataset["textSize"]).toBe("x-large");
        expect(onChange).toHaveBeenCalledWith("x-large");
    });

    test("§7.8 the hidden input tracks the selected value", async () => {
        const fixture = await mountSettled();
        await pick(fixture, "large");
        expect(q<HTMLInputElement>(fixture, 'input[type="hidden"]').value).toBe("large");
    });

    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        const fixture = await mountSettled({ storageKey: "lily-text-size" });
        expect(localStorage.getItem("lily-text-size")).toBeNull();
        await pick(fixture, "large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
    });

    test("§7.9 persists to localStorage and reads back on a fresh mount", async () => {
        const fixture = await mountSettled({ storageKey: "lily-text-size" });
        await pick(fixture, "large");
        expect(localStorage.getItem("lily-text-size")).toBe("large");
        fixture.destroy();
        resetRoot();

        await mountSettled({ storageKey: "lily-text-size" });
        expect(document.documentElement.dataset["textSize"]).toBe("large");
    });

    test("§7.10 a supplied value input wins over storage and defaults", async () => {
        localStorage.setItem("lily-text-size", "small");
        await mountSettled({
            value: "large",
            storageKey: "lily-text-size",
            defaultValue: "x-large",
        });
        expect(document.documentElement.dataset["textSize"]).toBe("large");
    });

    test("§7.10 defaultValue wins over the 'medium' fallback", async () => {
        await mountSettled({ defaultValue: "x-large" });
        expect(document.documentElement.dataset["textSize"]).toBe("x-large");
    });

    test("§7.11 a custom target receives data-text-size", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        await mountSettled({ target, defaultValue: "large" });
        expect(target.getAttribute("data-text-size")).toBe("large");
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
        target.remove();
    });
});

@Component({
    standalone: true,
    imports: [TextSizePicker, TextSizePickerIcon],
    template: `
    <lily-text-size-picker label="Text size" [sizes]="sizes" [value]="'large'">
      <ng-template lilyTextSizePickerIcon let-args>
        <span
          data-testid="custom"
          [attr.data-open]="args.open"
          [attr.data-value]="args.value"
          [attr.data-label-x-large]="args.labelFor('x-large')"
          >custom glyph</span
        >
      </ng-template>
    </lily-text-size-picker>
  `,
})
class IconTemplateHost {
    readonly sizes = SIZES;
}

describe("TextSizePicker — custom icon template (§7.12–§7.13)", () => {
    test("§7.12 className is appended to the root div", () => {
        const fixture = mount({ className: "extra" });
        expect(q<HTMLElement>(fixture, ".text-size-picker").classList.contains("extra")).toBe(true);
    });

    test("§7.13 a projected ng-template replaces the icon and receives ChildArgs", async () => {
        const fixture = TestBed.createComponent(IconTemplateHost);
        fixture.detectChanges();
        fixtures.push(fixture);
        await flush();
        fixture.detectChanges();

        const custom = q<HTMLElement>(fixture, '[data-testid="custom"]');
        expect(custom).toBeTruthy();
        // The custom template replaces the default SVG icon inside the button.
        expect(custom.closest("button")?.className).toContain("text-size-picker-button");
        expect(fixture.nativeElement.querySelector(".text-size-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-value")).toBe("large");
        expect(custom.getAttribute("data-label-x-large")).toBe("X Large");
    });
});

describe("TextSizePicker — accessibility hardening (§7.14–§7.17)", () => {
    async function openPicker(
        sizes: string[] = SIZES,
        extra: Record<string, unknown> = {},
    ): Promise<ComponentFixture<TextSizePicker>> {
        const fixture = await mountSettled({ sizes, ...extra });
        click(fixture, button(fixture));
        await flush();
        fixture.detectChanges();
        return fixture;
    }

    const active = (fixture: ComponentFixture<unknown>) =>
        (
            fixture.nativeElement.querySelector("[data-active]") as HTMLElement | null
        )?.textContent?.trim();

    test("§7.14 Tab from the open list puts focus on the button before closing", async () => {
        const fixture = await openPicker();
        const ul = list(fixture);
        expect(document.activeElement).toBe(ul);
        press(fixture, ul, "Tab");
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(button(fixture));
        expect(ul.hasAttribute("hidden")).toBe(true);
    });

    test("§7.15 a repeated typeahead character cycles through its matches", async () => {
        const fixture = await openPicker(["d1", "d2", "d3", "m"], {
            sizeLabels: { d1: "Dark", d2: "Dim", d3: "Dracula", m: "Light" },
            defaultValue: "m",
        });
        const ul = list(fixture);
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dark");
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dim");
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dracula");
    });

    test("§7.15 a multi-character buffer refines the match from the active option", async () => {
        const fixture = await openPicker(["d1", "d2", "d3", "m"], {
            sizeLabels: { d1: "Dark", d2: "Dim", d3: "Dracula", m: "Light" },
            defaultValue: "m",
        });
        const ul = list(fixture);
        press(fixture, ul, "d");
        press(fixture, ul, "r");
        expect(active(fixture)).toBe("Dracula");
    });

    test("§7.16 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `s${String(i).padStart(2, "0")}`);
        const fixture = await openPicker(many);
        const ul = list(fixture);
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("S10");
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("S20");
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("S24");
        press(fixture, ul, "PageUp");
        expect(active(fixture)).toBe("S14");
    });

    test("§7.17 an empty list opens without aria-activedescendant", async () => {
        const fixture = await openPicker([]);
        const ul = list(fixture);
        expect(ul.hasAttribute("hidden")).toBe(false);
        expect(ul.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("TextSizePicker — sizeName (§7.23)", () => {
    test("sizeName title-cases each hyphen-separated word", () => {
        expect(sizeName("small")).toBe("Small");
        expect(sizeName("x-large")).toBe("X Large");
    });

    test("sizeName handles a long multi-word slug", () => {
        expect(sizeName("extra-extra-large-print")).toBe("Extra Extra Large Print");
    });

    test("labelFor delegates to sizeName so there is one implementation", async () => {
        const fixture = await mountSettled();
        expect(fixture.componentInstance.labelFor("x-large")).toBe(sizeName("x-large"));
    });

    test("sizeLabels still override sizeName", async () => {
        const fixture = await mountSettled({
            sizeLabels: { large: "Comfortable" },
        });
        expect(fixture.componentInstance.labelFor("large")).toBe("Comfortable");
    });
});

describe("text-size-picker — tooltip (§7.24–§7.29)", () => {
    function setup() {
        const fixture = mount();
        const button = q<HTMLButtonElement>(fixture, ".text-size-picker-button");
        const tip = q<HTMLElement>(fixture, ".text-size-picker-tooltip");
        const hover = (el: Element, type: "mouseenter" | "mouseleave") => {
            el.dispatchEvent(new MouseEvent(type, { bubbles: true }));
            fixture.detectChanges();
        };
        const hidden = () => tip.hasAttribute("hidden");
        return { fixture, button, tip, hover, hidden };
    }

    test("§7.24 renders a role=tooltip element holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip, hidden } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Text size");
        expect(hidden()).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(tip.previousElementSibling).toBe(button.closest("lily-icon-button"));
    });

    test("§7.25 pointer over the button shows it; leaving hides it", () => {
        const { button, hover, hidden } = setup();
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
        hover(button, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.26 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip, hover, hidden } = setup();
        hover(button, "mouseenter");
        hover(button, "mouseleave");
        hover(tip, "mouseenter");
        expect(hidden()).toBe(false);
        hover(tip, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.27 keyboard focus shows it; blur hides it", async () => {
        const { fixture, button, hidden } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((s) => s === ":focus-visible");
        button.focus();
        fixture.detectChanges();
        expect(hidden()).toBe(false);
        button.blur();
        fixture.detectChanges();
        expect(hidden()).toBe(true);
    });

    test("§7.27 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { fixture, button, hidden } = setup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        fixture.detectChanges();
        expect(hidden()).toBe(true);
    });

    test("§7.28 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { fixture, button, hover, hidden } = setup();
        button.focus();
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
        const ev = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        button.dispatchEvent(ev);
        fixture.detectChanges();
        expect(hidden()).toBe(true);
        expect(document.activeElement).toBe(button);
        hover(button, "mouseleave");
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
    });

    test("§7.29 it is never shown while the popup is open", async () => {
        const { fixture, button, hover, hidden } = setup();
        hover(button, "mouseenter");
        button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        fixture.detectChanges();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(hidden()).toBe(true);
        hover(button, "mouseenter");
        expect(hidden()).toBe(true);
    });

    test("§7.30 pointer hover shows it with focus elsewhere; Escape on another element dismisses it, and the document listener is gone after hide/destroy", () => {
        const { fixture, button, hover, hidden } = setup();
        const keydownAdds = (spy: ReturnType<typeof vi.spyOn>) =>
            spy.mock.calls.filter((c) => c[0] === "keydown");
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        try {
            const other = document.createElement("input");
            document.body.appendChild(other);
            other.focus();
            hover(button, "mouseenter");
            expect(hidden()).toBe(false);
            expect(document.activeElement).toBe(other);
            expect(keydownAdds(add).length).toBe(1); // added once, not per change detection
            fixture.detectChanges();
            expect(keydownAdds(add).length).toBe(1);

            const ev = new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            other.dispatchEvent(ev);
            fixture.detectChanges();
            expect(hidden()).toBe(true);
            expect(ev.defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(other);
            expect(keydownAdds(remove).length).toBe(1); // removed on hide
            expect(keydownAdds(remove)[0][1]).toBe(keydownAdds(add)[0][1]);

            // Re-entering shows it again (listener re-added), destroy removes it.
            hover(button, "mouseleave");
            hover(button, "mouseenter");
            expect(hidden()).toBe(false);
            expect(keydownAdds(add).length).toBe(2);
            fixture.destroy();
            expect(keydownAdds(remove).length).toBe(2);
            other.remove();
        } finally {
            add.mockRestore();
            remove.mockRestore();
        }
    });
});

describe("TextSizePicker — open state and disabled", () => {
    function build(extra: Record<string, unknown> = {}): ComponentFixture<TextSizePicker> {
        const fixture = TestBed.createComponent(TextSizePicker);
        for (const [key, value] of Object.entries({
            ...{ label: "Text size", sizes: SIZES },
            ...extra,
        })) {
            fixture.componentRef.setInput(key, value);
        }
        fixture.detectChanges();
        return fixture;
    }
    const button = (f: ComponentFixture<unknown>) =>
        f.nativeElement.querySelector(
            ".text-size-picker-button button, button.text-size-picker-button",
        ) as HTMLButtonElement;
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

    test("open starts the popup open without emitting openChange", async () => {
        const fixture = build({ open: true });
        const changes: boolean[] = [];
        fixture.componentInstance.open.subscribe((v) => changes.push(v));
        fixture.detectChanges();
        await settle();
        expect(button(fixture).getAttribute("aria-expanded")).toBe("true");
        expect(changes).toEqual([]);
    });

    test("openChange fires once for each open and close by the user", async () => {
        const fixture = build();
        const changes: boolean[] = [];
        fixture.componentInstance.open.subscribe((v) => changes.push(v));
        button(fixture).click();
        fixture.detectChanges();
        await settle();
        button(fixture).click();
        fixture.detectChanges();
        await settle();
        expect(changes).toEqual([true, false]);
    });

    test("disabled disables the button and it cannot open", async () => {
        const fixture = build({ disabled: true });
        const changes: boolean[] = [];
        fixture.componentInstance.open.subscribe((v) => changes.push(v));
        expect(button(fixture).disabled).toBe(true);
        button(fixture).click();
        fixture.detectChanges();
        await settle();
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
        expect(changes).toEqual([]);
    });

    test("disabled closes a popup that was open", async () => {
        const fixture = build({ open: true, disabled: true });
        fixture.detectChanges();
        await settle();
        fixture.detectChanges();
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
    });
});

describe("TextSizePicker — user-chosen small text (tasks.md P96-T40)", () => {
    const root = () => document.documentElement.getAttribute("data-text-size");

    test("the scale goes down to three user-chosen steps after smallest", () => {
        expect(TEXT_SIZE_STEPS.slice(-4)).toEqual(["smallest", "tiny", "tinier", "tiniest"]);
        expect(TEXT_SIZE_STEPS).toHaveLength(10);
        expect(USER_CHOSEN_SIZES).toEqual(["tiny", "tinier", "tiniest"]);
    });

    test("a person can choose the smallest step, and it is kept for the next visit", async () => {
        const sizes = [...TEXT_SIZE_STEPS];
        const first = await mountSettled({ sizes, storageKey: "lily-text-size" });
        await pick(first, "tiniest", sizes);
        expect(root()).toBe("tiniest");
        expect(localStorage.getItem("lily-text-size")).toBe("tiniest");
        first.destroy();
        fixtures = fixtures.filter((f) => f !== first);
        resetRoot();
        await mountSettled({ sizes, storageKey: "lily-text-size" });
        expect(root()).toBe("tiniest");
    });

    test("is never the default: with nothing chosen, the fallback skips the user-chosen steps", async () => {
        // Listed smallest first, so the old fallback (sizes[0]) would have picked "tiniest".
        await mountSettled({ sizes: ["tiniest", "tinier", "tiny", "smallest", "large"] });
        expect(root()).toBe("smallest");
        expect(localStorage.length).toBe(0);
    });

    test("'normal' is the default when the scale has no 'medium'", async () => {
        await mountSettled({ sizes: [...TEXT_SIZE_STEPS].reverse() });
        expect(root()).toBe("normal");
    });

    test("a scale of user-chosen steps only applies nothing, so the browser's own size stays", async () => {
        await mountSettled({ sizes: ["tiny", "tinier"] });
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
    });

    test("an author's defaultValue among the user-chosen steps is refused", () => {
        expect(() => mount({ sizes: [...TEXT_SIZE_STEPS], defaultValue: "tiny" })).toThrow(
            RangeError,
        );
        expect(() => initialSize([...TEXT_SIZE_STEPS], "tiniest")).toThrow(/below 1rem/);
        expect(initialSize([...TEXT_SIZE_STEPS], "smallest")).toBe("smallest");
    });

    test("a bound value of a user-chosen step is the person's own and is applied", async () => {
        await mountSettled({ sizes: [...TEXT_SIZE_STEPS], value: "tinier" });
        expect(root()).toBe("tinier");
    });

    test("the step names come from the consumer, never built in", async () => {
        const fixture = await mountSettled({
            sizes: [...TEXT_SIZE_STEPS],
            sizeLabels: { tiny: "bach iawn", tinier: "llai iawn", tiniest: "lleiaf oll" },
        });
        const names = options(fixture).map((o) => o.textContent?.trim());
        expect(names.slice(-3)).toEqual(["bach iawn", "llai iawn", "lleiaf oll"]);
    });
});
