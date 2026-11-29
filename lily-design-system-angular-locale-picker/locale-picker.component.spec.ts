import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    LocalePicker,
    bcp47LocaleTag,
    isRtlLocale,
    localeEndonym,
    localeName,
    matchNavigatorLanguage,
} from "./locale-picker.component";

const LOCALES = ["en", "en_US", "fr", "fr_CA", "ar"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

function resetRoot(): void {
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
}

/** Fixtures created by a test, destroyed after it so listeners unwind. */
let fixtures: ComponentFixture<unknown>[] = [];

/** Create + render a LocalePicker with the supplied inputs. */
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<LocalePicker> {
    const fixture = TestBed.createComponent(LocalePicker);
    fixture.componentRef.setInput("label", "Language");
    fixture.componentRef.setInput("locales", LOCALES);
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
): Promise<ComponentFixture<LocalePicker>> {
    const fixture = mount(inputs);
    await flush();
    fixture.detectChanges();
    return fixture;
}

function q<T extends Element>(fixture: ComponentFixture<unknown>, sel: string): T {
    return fixture.nativeElement.querySelector(sel) as T;
}

function button(fixture: ComponentFixture<unknown>): HTMLButtonElement {
    return q<HTMLButtonElement>(fixture, ".locale-picker-button");
}

function list(fixture: ComponentFixture<unknown>): HTMLUListElement {
    return q<HTMLUListElement>(fixture, ".locale-picker-list");
}

function options(fixture: ComponentFixture<unknown>): HTMLLIElement[] {
    return Array.from(
        fixture.nativeElement.querySelectorAll(".locale-picker-option"),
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

/** Open the listbox and click the option for `code`. */
async function pick(
    fixture: ComponentFixture<unknown>,
    code: string,
    locales: string[] = LOCALES,
): Promise<void> {
    click(fixture, button(fixture));
    click(fixture, options(fixture)[locales.indexOf(code)]);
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

describe("LocalePicker — pure helpers (§7.7–§7.12)", () => {
    test("§7.7 bcp47LocaleTag converts en_US to en-US", () => {
        expect(bcp47LocaleTag("en_US")).toBe("en-US");
    });

    test("§7.8 bcp47LocaleTag converts zh_Hant_TW to zh-Hant-TW", () => {
        expect(bcp47LocaleTag("zh_Hant_TW")).toBe("zh-Hant-TW");
    });

    test("§7.9 bcp47LocaleTag leaves en untouched", () => {
        expect(bcp47LocaleTag("en")).toBe("en");
    });

    test("§7.10 RTL detection for ar, he_IL, and Arabic-script Uzbek", () => {
        expect(isRtlLocale("ar")).toBe(true);
        expect(isRtlLocale("he_IL")).toBe(true);
        expect(isRtlLocale("uz_Arab_AF")).toBe(true);
    });

    test("§7.11 LTR detection for en and fr_CA", () => {
        expect(isRtlLocale("en")).toBe(false);
        expect(isRtlLocale("fr_CA")).toBe(false);
    });

    test("§7.12 localeName resolves en_US via the built-in table", () => {
        expect(localeName("en_US")).toBe("English (United States)");
    });

    test("RTL detection is case-insensitive on script subtag", () => {
        expect(isRtlLocale("uz_arab_af")).toBe(true);
        expect(isRtlLocale("UZ_ARAB_AF")).toBe(true);
    });

    test("matchNavigatorLanguage exact match wins", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr_CA"])).toBe("fr_CA");
    });

    test("matchNavigatorLanguage language-only fallback", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr"])).toBe("fr");
    });

    test("matchNavigatorLanguage returns empty when no match", () => {
        expect(matchNavigatorLanguage(["xx-YY"], ["en", "fr"])).toBe("");
    });
});

describe("LocalePicker — markup contract (§4.3, §7.1–§7.6)", () => {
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
        const root = q<HTMLElement>(fixture, ".locale-picker");
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("locale-picker")).toBe(true);
        expect(root.classList.contains("extra")).toBe(true);
    });

    test("§7.1 the button renders the default globe SVG icon, hidden from assistive tech", () => {
        const fixture = mount();
        const icon = q<SVGElement>(fixture, ".locale-picker-icon");
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("circle")).toBeTruthy();
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        const fixture = mount({ label: "Choose language" });
        expect(button(fixture).getAttribute("aria-label")).toBe("Choose language");
        expect(list(fixture).getAttribute("aria-label")).toBe("Choose language");
    });

    test("§7.3 one option per locale; the hidden input carries the supplied name", async () => {
        const fixture = await mountSettled({ name: "lang" });
        expect(options(fixture).length).toBe(LOCALES.length);
        const hidden = q<HTMLInputElement>(fixture, 'input[type="hidden"]');
        expect(hidden.name).toBe("lang");
        expect(hidden.value).toBe("en");
    });

    test("§7.3 option ids are unique per instance", () => {
        const a = mount();
        const b = mount();
        const idsA = options(a).map((o) => o.id);
        const idsB = options(b).map((o) => o.id);
        expect(new Set([...idsA, ...idsB]).size).toBe(idsA.length + idsB.length);
        expect(idsA.every((id) => id.length > 0)).toBe(true);
    });

    test("§7.4 the listbox is hidden until the button is activated", () => {
        const fixture = mount();
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(false);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 the active locale is the aria-selected option", async () => {
        const fixture = await mountSettled();
        click(fixture, button(fixture));
        const selected = fixture.nativeElement.querySelectorAll(
            '[role="option"][aria-selected="true"]',
        ) as NodeListOf<HTMLElement>;
        expect(selected.length).toBe(1);
        expect(selected[0].getAttribute("lang")).toBe("en");
    });

    test("§7.4 the active option carries data-active while open", () => {
        const fixture = mount();
        click(fixture, button(fixture));
        const active = fixture.nativeElement.querySelectorAll(
            ".locale-picker-option[data-active]",
        ) as NodeListOf<HTMLElement>;
        expect(active.length).toBe(1);
    });

    test("§7.5 each option carries lang in BCP 47 hyphen form", () => {
        const fixture = mount({ locales: ["en", "en_US", "zh_Hant_TW"] });
        const opts = options(fixture);
        expect(opts[0].getAttribute("lang")).toBe("en");
        expect(opts[1].getAttribute("lang")).toBe("en-US");
        expect(opts[2].getAttribute("lang")).toBe("zh-Hant-TW");
    });

    test("§7.5 the button and the list carry no lang of their own", () => {
        const fixture = mount();
        expect(button(fixture).hasAttribute("lang")).toBe(false);
        expect(list(fixture).hasAttribute("lang")).toBe(false);
    });

    test("§7.6 visible option text uses localeLabels override when supplied", () => {
        const fixture = mount({
            locales: ["en", "fr"],
            localeLabels: { en: "English", fr: "Français" },
        });
        const text = (fixture.nativeElement.textContent ?? "") as string;
        expect(text).toMatch(/English/);
        expect(text).toMatch(/Français/);
    });

    test("§7.6 default option text is the locale's endonym, not the English exonym", () => {
        const fixture = mount({ locales: ["cy", "de"] });
        const text = (fixture.nativeElement.textContent ?? "") as string;
        // "Cymraeg", not "Welsh": the user who needs the language menu is
        // the one who cannot read the page's language, and the exonym
        // means nothing to them. The English table is now only a fallback
        // for runtimes without Intl.DisplayNames data.
        expect(text).toMatch(/Cymraeg/);
        expect(text).not.toMatch(/Welsh/);
        expect(text).toMatch(/Deutsch/);
        // The exported helper backs the rendered text and is
        // deterministic — no navigator dependency, so SSR and client
        // agree.
        expect(localeEndonym("cy")).toBe("Cymraeg");
        expect(localeEndonym("de")).toBe("Deutsch");
    });
});

describe("LocalePicker — keyboard contract (APG listbox, §7.24–§7.27)", () => {
    async function openWith(key: string): Promise<ComponentFixture<LocalePicker>> {
        const fixture = await mountSettled();
        press(fixture, button(fixture), key);
        await flush();
        fixture.detectChanges();
        return fixture;
    }

    test("§7.24 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            const fixture = await openWith(key);
            expect(list(fixture).hasAttribute("hidden")).toBe(false);
            expect(button(fixture).getAttribute("aria-expanded")).toBe("true");
        }
    });

    test("§7.24 opening puts the active descendant on the selected locale", async () => {
        const fixture = await openWith("ArrowDown");
        // "en" resolves as the initial locale, so it is index 0.
        expect(list(fixture).getAttribute("aria-activedescendant")).toBe(
            list(fixture).children[0].id,
        );
    });

    test("§7.24 ArrowUp opens with the last option active", async () => {
        const fixture = await openWith("ArrowUp");
        expect(list(fixture).getAttribute("aria-activedescendant")).toBe(
            list(fixture).children[LOCALES.length - 1].id,
        );
    });

    test("§7.24 opening moves focus to the listbox", async () => {
        const fixture = await openWith("ArrowDown");
        expect(document.activeElement).toBe(list(fixture));
    });

    test("§7.25 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[1].id);
        press(fixture, ul, "ArrowUp");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
        // Clamps at the top rather than wrapping.
        press(fixture, ul, "ArrowUp");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
    });

    test("§7.25 ArrowDown clamps at the last option", async () => {
        const fixture = await openWith("ArrowUp");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[LOCALES.length - 1].id);
    });

    test("§7.25 Home and End jump to the first and last option", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "End");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[LOCALES.length - 1].id);
        press(fixture, ul, "Home");
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[0].id);
    });

    test("§7.26 Enter selects the active option, applies it, and closes", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        press(fixture, ul, "Enter");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.getAttribute("lang")).toBe("en-US");
    });

    test("§7.26 Enter returns focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        press(fixture, list(fixture), "Enter");
        await flush();
        fixture.detectChanges();
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.26 Space selects the active option and closes", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        press(fixture, ul, " ");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("en-US");
    });

    test("§7.27 Escape closes without changing the locale", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "ArrowDown");
        press(fixture, ul, "Escape");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("en");
    });

    test("§7.27 Escape returns focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        press(fixture, list(fixture), "Escape");
        await flush();
        fixture.detectChanges();
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.27 Tab closes after handing focus to the button", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "Tab");
        await flush();
        fixture.detectChanges();
        expect(ul.hasAttribute("hidden")).toBe(true);
        // Focus sits on the button — not pulled back after the fact, but
        // placed there before the list hides, so the browser's default Tab
        // proceeds from the picker's position (see §7.28).
        expect(document.activeElement).toBe(button(fixture));
    });

    test("§7.27 typeahead moves the active descendant by label prefix", async () => {
        const fixture = await openWith("ArrowDown");
        const ul = list(fixture);
        press(fixture, ul, "F");
        // "français" — the endonym for "fr" — is index 2 in LOCALES.
        expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[2].id);
    });

    test("§7.27 the typeahead buffer resets after the 500 ms pause", async () => {
        vi.useFakeTimers();
        try {
            // Consumer labels pin the typeahead targets, so the assertions
            // do not depend on any runtime's endonym data.
            const fixture = mount({
                value: "en",
                localeLabels: {
                    en: "English",
                    en_US: "English (United States)",
                    fr: "French",
                    fr_CA: "French (Canada)",
                    ar: "Arabic",
                },
            });
            press(fixture, button(fixture), "ArrowDown");
            const ul = list(fixture);
            press(fixture, ul, "a");
            // "Arabic" is index 4 in LOCALES.
            expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[4].id);
            // Without a reset, "a" + "f" would match nothing; after the pause
            // the buffer is empty so "f" alone matches "French".
            vi.advanceTimersByTime(600);
            press(fixture, ul, "f");
            expect(ul.getAttribute("aria-activedescendant")).toBe(ul.children[2].id);
        } finally {
            vi.useRealTimers();
        }
    });

    test("§7.27 clicking an option selects it, applies it, and closes the listbox", async () => {
        const fixture = await mountSettled();
        await pick(fixture, "ar");
        expect(document.documentElement.getAttribute("lang")).toBe("ar");
        expect(document.documentElement.getAttribute("dir")).toBe("rtl");
        // A pointer selection closes, exactly as Enter does. The asymmetry
        // would be invisible to a consumer reading the DOM: a stale
        // aria-expanded over a hidden list makes every later click miss the
        // options.
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
        expect(button(fixture).getAttribute("aria-expanded")).toBe("false");
    });

    test("§7.27 clicking outside the root closes the listbox", async () => {
        const fixture = await mountSettled();
        click(fixture, button(fixture));
        expect(list(fixture).hasAttribute("hidden")).toBe(false);
        document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        fixture.detectChanges();
        expect(list(fixture).hasAttribute("hidden")).toBe(true);
    });
});

describe("LocalePicker — locale application (§5.5, §7.13–§7.17)", () => {
    test("§7.13 sets target.lang to the BCP 47 form of the resolved initial locale", async () => {
        await mountSettled({ defaultValue: "en_US" });
        expect(document.documentElement.lang).toBe("en-US");
    });

    test("§7.14 sets dir=rtl for an RTL initial locale", async () => {
        await mountSettled({ locales: ["ar", "en"], defaultValue: "ar" });
        expect(document.documentElement.dir).toBe("rtl");
    });

    test("§7.14 sets dir=ltr for an LTR initial locale", async () => {
        await mountSettled({ locales: ["en", "ar"], defaultValue: "en" });
        expect(document.documentElement.dir).toBe("ltr");
    });

    test("§7.15 when applyDir=false, dir is never written", async () => {
        await mountSettled({
            locales: ["ar", "en"],
            defaultValue: "ar",
            applyDir: false,
        });
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        expect(document.documentElement.lang).toBe("ar");
    });

    test("§7.16 selecting a different option updates lang, dir, and emits localeChange", async () => {
        const fixture = await mountSettled({ defaultValue: "en" });
        const onChange = vi.fn();
        fixture.componentInstance.localeChange.subscribe(onChange);
        await pick(fixture, "ar");
        expect(document.documentElement.lang).toBe("ar");
        expect(document.documentElement.dir).toBe("rtl");
        expect(onChange).toHaveBeenCalledWith("ar");
    });

    test("§7.16 localeChange receives the consumer-form code (not BCP 47)", async () => {
        const fixture = await mountSettled({ defaultValue: "en" });
        const onChange = vi.fn();
        fixture.componentInstance.localeChange.subscribe(onChange);
        await pick(fixture, "en_US");
        expect(onChange).toHaveBeenLastCalledWith("en_US");
        expect(document.documentElement.lang).toBe("en-US");
    });

    test("§7.16 the hidden input tracks the selected value", async () => {
        const fixture = await mountSettled({ defaultValue: "en" });
        await pick(fixture, "fr");
        expect(q<HTMLInputElement>(fixture, 'input[type="hidden"]').value).toBe("fr");
    });

    test("§7.17 a custom target receives lang and dir", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        await mountSettled({ locales: ["ar", "en"], defaultValue: "ar", target });
        expect(target.getAttribute("lang")).toBe("ar");
        expect(target.getAttribute("dir")).toBe("rtl");
        // Document root must remain untouched.
        expect(document.documentElement.hasAttribute("lang")).toBe(false);
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        target.remove();
    });
});

describe("LocalePicker — initial-value resolution (§5.2, §5.3, §7.18–§7.21)", () => {
    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        const fixture = await mountSettled({ storageKey: "lily-locale" });
        expect(localStorage.getItem("lily-locale")).toBeNull();
        await pick(fixture, "fr");
        await flush();
        expect(localStorage.getItem("lily-locale")).toBe("fr");
    });

    test("§7.18 persists to localStorage and reads back on a fresh mount", async () => {
        const fixture = await mountSettled({ storageKey: "lily-locale" });
        await pick(fixture, "fr");
        expect(localStorage.getItem("lily-locale")).toBe("fr");
        fixture.destroy();
        resetRoot();

        await mountSettled({ storageKey: "lily-locale" });
        expect(document.documentElement.lang).toBe("fr");
    });

    test("§7.19 a supplied non-empty value input wins over storage and defaults", async () => {
        localStorage.setItem("lily-locale", "ar");
        await mountSettled({
            value: "en",
            storageKey: "lily-locale",
            defaultValue: "fr",
        });
        expect(document.documentElement.lang).toBe("en");
    });

    test("§7.20 navigator detection resolves exact match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA", "fr"],
        });
        await mountSettled({
            locales: ["en", "fr_CA", "fr"],
            detectFromNavigator: true,
        });
        expect(document.documentElement.lang).toBe("fr-CA");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });

    test("§7.21 navigator detection falls back to language-only match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA"],
        });
        await mountSettled({ locales: ["en", "fr"], detectFromNavigator: true });
        expect(document.documentElement.lang).toBe("fr");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });
});

@Component({
    standalone: true,
    imports: [LocalePicker],
    template: `
    <lily-locale-picker label="Language" [locales]="locales" [value]="'fr'">
      <ng-template let-args>
        <span
          data-testid="custom"
          [attr.data-open]="args.open"
          [attr.data-value]="args.value"
          [attr.data-label-en-us]="args.labelFor('en_US')"
          >custom glyph</span
        >
      </ng-template>
    </lily-locale-picker>
  `,
})
class IconTemplateHost {
    readonly locales = LOCALES;
}

describe("LocalePicker — custom icon template (§7.22–§7.23)", () => {
    test("§7.22 className is appended to the root div", () => {
        const fixture = mount({ className: "extra" });
        expect(q<HTMLElement>(fixture, ".locale-picker").classList.contains("extra")).toBe(true);
    });

    test("§7.23 a projected ng-template replaces the icon and receives ChildArgs", async () => {
        const fixture = TestBed.createComponent(IconTemplateHost);
        fixture.detectChanges();
        fixtures.push(fixture);
        await flush();
        fixture.detectChanges();

        const custom = q<HTMLElement>(fixture, '[data-testid="custom"]');
        expect(custom).toBeTruthy();
        // The custom template replaces the default SVG icon inside the button.
        expect(custom.closest("button")?.className).toContain("locale-picker-button");
        expect(fixture.nativeElement.querySelector(".locale-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-value")).toBe("fr");
        // labelFor now resolves the endonym; assert against the exported
        // helper rather than a hardcoded string, so an ICU wording change
        // cannot break the test without a real behaviour change.
        expect(custom.getAttribute("data-label-en-us")).toBe(localeEndonym("en_US"));
    });
});

describe("LocalePicker — accessibility hardening (§7.28–§7.32)", () => {
    async function openPicker(
        locales: string[] = LOCALES,
        extra: Record<string, unknown> = {},
    ): Promise<ComponentFixture<LocalePicker>> {
        const fixture = await mountSettled({ locales, ...extra });
        click(fixture, button(fixture));
        await flush();
        fixture.detectChanges();
        return fixture;
    }

    const active = (fixture: ComponentFixture<unknown>) =>
        (
            fixture.nativeElement.querySelector("[data-active]") as HTMLElement | null
        )?.textContent?.trim();

    test("§7.28 Tab from the open list puts focus on the button before closing", async () => {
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

    test("§7.29 lang is claimed only when the label is the endonym", async () => {
        const fixture = mount({
            locales: ["cy", "ar"],
            localeLabels: { ar: "Arabic" },
        });
        const opts = options(fixture);
        // Endonym label: the text really is Welsh, so lang="cy" is a true
        // claim and a screen reader may switch voice.
        expect(opts[0].textContent?.trim()).toBe("Cymraeg");
        expect(opts[0].getAttribute("lang")).toBe("cy");
        // Consumer label: its language is unknown, so no claim — the
        // English word "Arabic" must not be handed to an Arabic voice.
        expect(opts[1].textContent?.trim()).toBe("Arabic");
        expect(opts[1].getAttribute("lang")).toBeNull();
    });

    test("§7.30 a repeated typeahead character cycles through its matches", async () => {
        const fixture = await openPicker(["l1", "l2", "l3", "l4"], {
            localeLabels: { l1: "Dark", l2: "Dim", l3: "Dracula", l4: "Light" },
            defaultValue: "l4",
        });
        const ul = list(fixture);
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dark");
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dim");
        press(fixture, ul, "d");
        expect(active(fixture)).toBe("Dracula");
    });

    test("§7.30 a multi-character buffer refines the match from the active option", async () => {
        const fixture = await openPicker(["l1", "l2", "l3", "l4"], {
            localeLabels: { l1: "Dark", l2: "Dim", l3: "Dracula", l4: "Light" },
            defaultValue: "l4",
        });
        const ul = list(fixture);
        press(fixture, ul, "d");
        press(fixture, ul, "r");
        expect(active(fixture)).toBe("Dracula");
    });

    test("§7.31 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `x${String(i).padStart(2, "0")}`);
        const labels = Object.fromEntries(many.map((l) => [l, l.toUpperCase()]));
        const fixture = await openPicker(many, { localeLabels: labels });
        const ul = list(fixture);
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("X10");
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("X20");
        press(fixture, ul, "PageDown");
        expect(active(fixture)).toBe("X24");
        press(fixture, ul, "PageUp");
        expect(active(fixture)).toBe("X14");
    });

    test("§7.32 an empty list opens without aria-activedescendant", async () => {
        const fixture = await openPicker([]);
        const ul = list(fixture);
        expect(ul.hasAttribute("hidden")).toBe(false);
        expect(ul.getAttribute("aria-activedescendant")).toBeNull();
    });

    test("§7.33 opening the listbox, closing via Escape, and closing via Tab all pass preventScroll", async () => {
        const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
        const fixture = await openPicker();
        const ul = list(fixture);
        expect(document.activeElement).toBe(ul);
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        press(fixture, ul, "Escape");
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        click(fixture, button(fixture));
        await flush();
        fixture.detectChanges();
        press(fixture, list(fixture), "Tab");
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        focusSpy.mockRestore();
    });
});

describe("locale-picker — tooltip (§7.34–§7.39)", () => {
    function setup() {
        const fixture = mount();
        const button = q<HTMLButtonElement>(fixture, ".locale-picker-button");
        const tip = q<HTMLElement>(fixture, ".locale-picker-tooltip");
        const hover = (el: Element, type: "mouseenter" | "mouseleave") => {
            el.dispatchEvent(new MouseEvent(type, { bubbles: true }));
            fixture.detectChanges();
        };
        const hidden = () => tip.hasAttribute("hidden");
        return { fixture, button, tip, hover, hidden };
    }

    test("§7.34 renders a role=tooltip element holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip, hidden } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Language");
        expect(hidden()).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(tip.previousElementSibling).toBe(button.closest("lily-icon-button"));
    });

    test("§7.35 pointer over the button shows it; leaving hides it", () => {
        const { button, hover, hidden } = setup();
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
        hover(button, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.36 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip, hover, hidden } = setup();
        hover(button, "mouseenter");
        hover(button, "mouseleave");
        hover(tip, "mouseenter");
        expect(hidden()).toBe(false);
        hover(tip, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.37 keyboard focus shows it; blur hides it", async () => {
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

    test("§7.37 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { fixture, button, hidden } = setup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        fixture.detectChanges();
        expect(hidden()).toBe(true);
    });

    test("§7.38 Escape dismisses it without moving focus; re-entering shows it again", () => {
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

    test("§7.39 it is never shown while the popup is open", async () => {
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

    test("§7.40 pointer hover shows it with focus elsewhere; Escape on another element dismisses it, and the document listener is gone after hide/destroy", () => {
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

describe("LocalePicker — open state and disabled", () => {
    function build(extra: Record<string, unknown> = {}): ComponentFixture<LocalePicker> {
        const fixture = TestBed.createComponent(LocalePicker);
        for (const [key, value] of Object.entries({
            ...{ label: "Language", locales: LOCALES },
            ...extra,
        })) {
            fixture.componentRef.setInput(key, value);
        }
        fixture.detectChanges();
        return fixture;
    }
    const button = (f: ComponentFixture<unknown>) =>
        f.nativeElement.querySelector(
            ".locale-picker-button button, button.locale-picker-button",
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
