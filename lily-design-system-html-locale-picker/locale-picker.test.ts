import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    LocalePicker,
    bcp47LocaleTag,
    isRtlLocale,
    localeName,
    localeEndonym,
    matchNavigatorLanguage,
} from "./locale-picker.js";

// Ensure the custom element is registered exactly once.
if (typeof customElements !== "undefined" && !customElements.get("locale-picker")) {
    customElements.define("locale-picker", LocalePicker);
}

const LOCALES = ["en", "en_US", "fr", "fr_CA", "ar"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

function resetRoot(): void {
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
}

function mount(attrs: Record<string, string>): LocalePicker {
    const el = document.createElement("locale-picker") as LocalePicker;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.appendChild(el);
    return el;
}

function button(): HTMLButtonElement {
    return document.body.querySelector<HTMLButtonElement>(".locale-picker-button")!;
}

function list(): HTMLUListElement {
    return document.body.querySelector<HTMLUListElement>(".locale-picker-list")!;
}

function options(): HTMLLIElement[] {
    return [...document.body.querySelectorAll<HTMLLIElement>(".locale-picker-option")];
}

function press(el: Element, key: string): void {
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

function click(el: Element): void {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

/** Open the listbox and click the option for `code`. */
function pick(code: string, locales: string[] = LOCALES): void {
    click(button());
    click(options()[locales.indexOf(code)]);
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

describe("<locale-picker> — pure helpers (§7.2)", () => {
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

    test("matchNavigatorLanguage exact match wins", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr_CA"])).toBe("fr_CA");
    });

    test("matchNavigatorLanguage language-only fallback", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr"])).toBe("fr");
    });
});

describe("<locale-picker> — markup contract (§7.1)", () => {
    test("§7.1 renders a div root containing a button that controls a listbox", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        const root = document.body.querySelector("div.locale-picker")!;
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

    test("§7.1 the button renders the globe glyph, hidden from assistive tech", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        const icon = document.body.querySelector<SVGElement>(".locale-picker-icon")!;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("circle")).toBeTruthy();
        expect(icon.closest("button")).toBe(button());
    });

    test("§7.2 aria-label names the button and the listbox", async () => {
        mount({ label: "Choose language", locales: LOCALES.join(",") });
        await flush();
        expect(button().getAttribute("aria-label")).toBe("Choose language");
        expect(list().getAttribute("aria-label")).toBe("Choose language");
    });

    test("§7.3 one option per locale; the hidden input carries the supplied name and value", async () => {
        mount({ label: "Language", locales: LOCALES.join(","), name: "lang" });
        await flush();
        expect(options().length).toBe(LOCALES.length);
        const hidden = document.body.querySelector<HTMLInputElement>('input[type="hidden"]')!;
        expect(hidden.name).toBe("lang");
        expect(hidden.value).toBe("en");
    });

    test("§7.3 no placeholder option is rendered any more", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        expect(document.body.querySelector(".locale-picker-placeholder")).toBeNull();
        expect(document.body.querySelector("select")).toBeNull();
    });

    test("§7.4 the listbox is hidden until the button is activated", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(list().getAttribute("tabindex")).toBe("-1");
        click(button());
        expect(list().hasAttribute("hidden")).toBe(false);
        expect(button().getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 the active locale is the aria-selected option", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        click(button());
        const selected = document.body.querySelectorAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].getAttribute("lang")).toBe("en");
    });

    test("§7.4 clicking an option selects it, applies it, and closes the listbox", async () => {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        pick("en_US");
        await flush();
        expect(document.documentElement.getAttribute("lang")).toBe("en-US");
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(button().getAttribute("aria-expanded")).toBe("false");
        const hidden = document.body.querySelector<HTMLInputElement>('input[type="hidden"]')!;
        expect(hidden.value).toBe("en_US");
    });

    test("§7.5 each option carries lang in BCP 47 hyphen form; the button and list do not", async () => {
        mount({ label: "Language", locales: "en,en_US,zh_Hant_TW" });
        await flush();
        const opts = options();
        expect(opts[0].getAttribute("lang")).toBe("en");
        expect(opts[1].getAttribute("lang")).toBe("en-US");
        expect(opts[2].getAttribute("lang")).toBe("zh-Hant-TW");
        expect(button().hasAttribute("lang")).toBe(false);
        expect(list().hasAttribute("lang")).toBe(false);
    });

    test("§7.6 default rendering uses localeLabels override when supplied", async () => {
        mount({
            label: "Language",
            locales: "en,fr",
            "locale-labels": JSON.stringify({ en: "English", fr: "Français" }),
        });
        await flush();
        const text = document.body.textContent ?? "";
        expect(text).toContain("English");
        expect(text).toContain("Français");
    });

    test("§7.6 default option text is the locale's endonym, not the English exonym", async () => {
        mount({ label: "Language", locales: "cy,de" });
        await flush();
        const text = document.body.textContent ?? "";
        // "Cymraeg", not "Welsh": the user who needs the language menu is
        // the one who cannot read the page's language, and the exonym
        // means nothing to them. The English table is now only a fallback
        // for runtimes without Intl.DisplayNames data.
        expect(text).toContain("Cymraeg");
        expect(text).not.toContain("Welsh");
        expect(text).toContain("Deutsch");
        // The exported helper backs the rendered text and is
        // deterministic — no navigator dependency, so SSR and client
        // agree.
        expect(localeEndonym("cy")).toBe("Cymraeg");
        expect(localeEndonym("de")).toBe("Deutsch");
    });

    test("§7.6 the endonym backs the default label for region-qualified codes", async () => {
        mount({ label: "Language", locales: "en_US" });
        await flush();
        const text = document.body.textContent ?? "";
        // Assert via the exported helper rather than a hardcoded string,
        // so an ICU wording change cannot break the test without a real
        // behaviour change.
        expect(localeEndonym("en_US")).not.toBe("");
        expect(text).toContain(localeEndonym("en_US"));
    });
});

describe("<locale-picker> — keyboard contract (APG listbox, §7.24–§7.28)", () => {
    async function openWith(key: string): Promise<void> {
        mount({ label: "Language", locales: LOCALES.join(",") });
        await flush();
        press(button(), key);
    }

    test("§7.24 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            await openWith(key);
            expect(list().hasAttribute("hidden")).toBe(false);
            document.body.replaceChildren();
        }
    });

    test("§7.24 opening moves focus to the listbox and activates the selected option", async () => {
        await openWith("ArrowDown");
        expect(document.activeElement).toBe(list());
        // "en" is the resolved initial value, index 0.
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
        expect(options()[0].hasAttribute("data-active")).toBe(true);
    });

    test("§7.24 ArrowUp opens with the last option active", async () => {
        await openWith("ArrowUp");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[LOCALES.length - 1].id);
    });

    test("§7.25 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        await openWith("ArrowDown");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
        // Clamp at the top.
        press(list(), "ArrowUp");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
        press(list(), "ArrowDown");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[1].id);
        // Clamp at the bottom.
        for (let i = 0; i < LOCALES.length + 2; i++) press(list(), "ArrowDown");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[LOCALES.length - 1].id);
    });

    test("§7.25 Home and End jump to the first and last option", async () => {
        await openWith("ArrowDown");
        press(list(), "End");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[LOCALES.length - 1].id);
        press(list(), "Home");
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("§7.26 Enter selects the active option, applies it, closes, and refocuses the button", async () => {
        await openWith("ArrowDown");
        press(list(), "ArrowDown");
        press(list(), "Enter");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(button().getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.getAttribute("lang")).toBe("en-US");
        expect(document.activeElement).toBe(button());
        expect(list().hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("§7.26 Space also selects the active option", async () => {
        await openWith("ArrowDown");
        press(list(), "End");
        press(list(), " ");
        await flush();
        // Last locale is "ar" — RTL.
        expect(document.documentElement.getAttribute("lang")).toBe("ar");
        expect(document.documentElement.getAttribute("dir")).toBe("rtl");
        expect(list().hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 Escape closes without changing the locale and refocuses the button", async () => {
        await openWith("ArrowDown");
        press(list(), "ArrowDown");
        press(list(), "Escape");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("en");
        expect(document.activeElement).toBe(button());
    });

    test("§7.27 Tab closes the list; the hardening contract (§7.30) moves focus to the button first", async () => {
        await openWith("ArrowDown");
        press(list(), "Tab");
        await flush();
        expect(list().hasAttribute("hidden")).toBe(true);
    });

    test("§7.28 typeahead moves the active descendant by label prefix", async () => {
        await openWith("ArrowDown");
        press(list(), "f");
        // "français" (the endonym for "fr") is index 2 in LOCALES.
        expect(list().getAttribute("aria-activedescendant")).toBe(options()[2].id);
    });

    test("§7.28 a click outside the root closes the listbox", async () => {
        await openWith("ArrowDown");
        expect(list().hasAttribute("hidden")).toBe(false);
        click(document.body);
        expect(list().hasAttribute("hidden")).toBe(true);
    });
});

describe("<locale-picker> — locale application (§7.3)", () => {
    test("§7.13 sets target.lang to the BCP 47 form of the resolved initial locale", async () => {
        mount({
            label: "Language",
            locales: LOCALES.join(","),
            "default-value": "en_US",
        });
        await flush();
        expect(document.documentElement.lang).toBe("en-US");
    });

    test("§7.14 sets dir=rtl for an RTL initial locale", async () => {
        mount({
            label: "Language",
            locales: "ar,en",
            "default-value": "ar",
        });
        await flush();
        expect(document.documentElement.dir).toBe("rtl");
    });

    test("§7.14 sets dir=ltr for an LTR initial locale", async () => {
        mount({
            label: "Language",
            locales: "en,ar",
            "default-value": "en",
        });
        await flush();
        expect(document.documentElement.dir).toBe("ltr");
    });

    test("§7.15 when apply-dir=false, dir is never written", async () => {
        mount({
            label: "Language",
            locales: "ar,en",
            "default-value": "ar",
            "apply-dir": "false",
        });
        await flush();
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        expect(document.documentElement.lang).toBe("ar");
    });

    test("§7.16 selecting a different option updates lang, dir, and fires localechange (consumer form)", async () => {
        const onChange = vi.fn();
        const el = mount({
            label: "Language",
            locales: LOCALES.join(","),
            "default-value": "en",
        });
        el.addEventListener("localechange", (e) => {
            onChange((e as CustomEvent<{ locale: string }>).detail.locale);
        });
        await flush();
        pick("en_US"); // consumer form
        await flush();
        expect(document.documentElement.lang).toBe("en-US");
        expect(onChange).toHaveBeenLastCalledWith("en_US");

        pick("ar");
        await flush();
        expect(document.documentElement.lang).toBe("ar");
        expect(document.documentElement.dir).toBe("rtl");
        expect(onChange).toHaveBeenLastCalledWith("ar");
    });

    test("§7.17 a custom target receives lang and dir", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        const el = document.createElement("locale-picker") as LocalePicker;
        el.setAttribute("label", "Language");
        el.setAttribute("locales", "ar,en");
        el.setAttribute("default-value", "ar");
        el.target = target;
        document.body.appendChild(el);
        await flush();
        expect(target.getAttribute("lang")).toBe("ar");
        expect(target.getAttribute("dir")).toBe("rtl");
        // Document root must remain untouched.
        expect(document.documentElement.hasAttribute("lang")).toBe(false);
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        target.remove();
    });
});

describe("<locale-picker> — initial-value resolution (§7.4)", () => {
    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        const first = mount({
            label: "Language",
            locales: LOCALES.join(","),
            "storage-key": "lily-locale",
        });
        await flush();
        expect(localStorage.getItem("lily-locale")).toBeNull();
        pick("fr");
        await flush();
        expect(localStorage.getItem("lily-locale")).toBe("fr");
    });

    test("§7.18 persists to localStorage and reads back on a fresh mount", async () => {
        const first = mount({
            label: "Language",
            locales: LOCALES.join(","),
            "storage-key": "lily-locale",
        });
        await flush();
        pick("fr");
        await flush();
        expect(localStorage.getItem("lily-locale")).toBe("fr");
        first.remove();
        resetRoot();

        mount({
            label: "Language",
            locales: LOCALES.join(","),
            "storage-key": "lily-locale",
        });
        await flush();
        expect(document.documentElement.lang).toBe("fr");
    });

    test("§7.19 a supplied non-empty value attribute wins over storage and defaults", async () => {
        localStorage.setItem("lily-locale", "ar");
        mount({
            label: "Language",
            locales: LOCALES.join(","),
            value: "en",
            "storage-key": "lily-locale",
            "default-value": "fr",
        });
        await flush();
        expect(document.documentElement.lang).toBe("en");
    });

    test("§7.20 navigator detection resolves exact match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA", "fr"],
        });
        mount({
            label: "Language",
            locales: "en,fr_CA,fr",
            "detect-from-navigator": "",
        });
        await flush();
        expect(document.documentElement.lang).toBe("fr-CA");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });

    test("§7.21 navigator detection falls back to language-only match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA"],
        });
        mount({
            label: "Language",
            locales: "en,fr",
            "detect-from-navigator": "",
        });
        await flush();
        expect(document.documentElement.lang).toBe("fr");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });
});

describe("<locale-picker> — property API (§7.5)", () => {
    test("§7.22 setting el.locales as an array mirrors the CSV attribute", async () => {
        const el = mount({ label: "Language", locales: "en,fr" }) as LocalePicker;
        await flush();
        el.locales = ["en", "fr", "ar"];
        await flush();
        expect(el.getAttribute("locales")).toBe("en,fr,ar");
        expect(el.querySelectorAll(".locale-picker-option").length).toBe(3);
    });

    test("§7.23 setting el.localeLabels as an object mirrors the JSON attribute", async () => {
        const el = mount({ label: "Language", locales: "en,fr" }) as LocalePicker;
        await flush();
        el.localeLabels = { en: "English", fr: "Français" };
        await flush();
        expect(el.getAttribute("locale-labels")).toBe(
            JSON.stringify({ en: "English", fr: "Français" }),
        );
        const text = document.body.textContent ?? "";
        expect(text).toContain("Français");
    });

    test("§7.23 the consumer class is appended to the root class hook", async () => {
        mount({ label: "Language", locales: "en,fr", class: "my-picker" });
        await flush();
        const root = document.body.querySelector("div.locale-picker")!;
        expect(root.className).toBe("locale-picker my-picker");
    });

    test("§7.23 option ids are unique across instances", async () => {
        mount({ label: "A", locales: "en,fr" });
        mount({ label: "B", locales: "en,fr" });
        await flush();
        const ids = options().map((o) => o.id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});

describe("<locale-picker> — custom rendering by subclass (§7.29)", () => {
    class FlagLocalePicker extends LocalePicker {
        renderButtonContent(): Node {
            const span = document.createElement("span");
            span.setAttribute("data-testid", "custom");
            span.setAttribute("data-open", String(this.open));
            span.setAttribute("data-value", this.value);
            span.setAttribute("data-label-fr", this.labelFor("fr"));
            span.textContent = "custom glyph";
            return span;
        }
    }
    if (!customElements.get("flag-locale-picker")) {
        customElements.define("flag-locale-picker", FlagLocalePicker);
    }

    test("§7.29 renderButtonContent replaces the glyph and keeps the aria wiring", async () => {
        const el = document.createElement("flag-locale-picker") as FlagLocalePicker;
        el.setAttribute("label", "Language");
        el.setAttribute("locales", LOCALES.join(","));
        el.setAttribute("value", "fr");
        document.body.appendChild(el);
        await flush();

        const custom = el.querySelector<HTMLElement>('[data-testid="custom"]')!;
        expect(custom.closest("button")?.className).toBe("locale-picker-button");
        expect(el.querySelector(".locale-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-value")).toBe("fr");
        // labelFor now resolves the endonym; assert against the exported
        // helper rather than a hardcoded string, so an ICU wording change
        // cannot break the test without a real behaviour change.
        expect(custom.getAttribute("data-label-fr")).toBe(localeEndonym("fr"));

        const btn = el.querySelector<HTMLButtonElement>(".locale-picker-button")!;
        expect(btn.getAttribute("aria-haspopup")).toBe("listbox");
        expect(btn.getAttribute("aria-label")).toBe("Language");
        expect(el.querySelector(`#${btn.getAttribute("aria-controls")}`)).not.toBeNull();
    });

    test("§7.29 renderButtonContent re-runs when value or open changes", async () => {
        const el = document.createElement("flag-locale-picker") as FlagLocalePicker;
        el.setAttribute("label", "Language");
        el.setAttribute("locales", LOCALES.join(","));
        document.body.appendChild(el);
        await flush();
        const read = (attr: string) =>
            el.querySelector('[data-testid="custom"]')!.getAttribute(attr);

        expect(read("data-value")).toBe("en");

        // A value change must refresh the button content, mirroring the
        // reactive `children` snippet in the other frameworks.
        el.value = "fr_CA";
        await flush();
        expect(read("data-value")).toBe("fr_CA");

        // So must opening the listbox.
        el.openList();
        expect(read("data-open")).toBe("true");
        el.closeList();
        expect(read("data-open")).toBe("false");
    });

    test("§7.29 a subclass still fires localechange through the base lifecycle", async () => {
        const el = document.createElement("flag-locale-picker") as FlagLocalePicker;
        el.setAttribute("label", "Language");
        el.setAttribute("locales", LOCALES.join(","));
        document.body.appendChild(el);
        await flush();
        let detail: { locale: string } | undefined;
        el.addEventListener("localechange", (e) => {
            detail = (e as CustomEvent<{ locale: string }>).detail;
        });
        el.value = "ar";
        expect(detail).toEqual({ locale: "ar" });
    });
});

describe("<locale-picker> — accessibility hardening (§7.30–§7.34; canonical Svelte §7.28–§7.32)", () => {
    async function openPicker(locales: string[] = LOCALES, extra: Record<string, string> = {}) {
        mount({ label: "Language", locales: locales.join(","), ...extra });
        await flush();
        click(button());
        await flush();
        return { button: button(), list: list() };
    }

    const active = (listEl: HTMLElement) =>
        listEl.querySelector("[data-active]")?.textContent?.trim();

    test("§7.30 Tab from the open list puts focus on the button before closing", async () => {
        const { button: btn, list: listEl } = await openPicker();
        expect(document.activeElement).toBe(listEl);
        press(listEl, "Tab");
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(btn);
        expect(listEl.hasAttribute("hidden")).toBe(true);
    });

    test("§7.31 lang is claimed only when the label is the endonym", async () => {
        mount({
            label: "Language",
            locales: "cy,ar",
            "locale-labels": JSON.stringify({ ar: "Arabic" }),
        });
        await flush();
        const opts = options();
        // Endonym label: the text really is Welsh, so lang="cy" is a true
        // claim and a screen reader may switch voice.
        expect(opts[0].textContent?.trim()).toBe("Cymraeg");
        expect(opts[0].getAttribute("lang")).toBe("cy");
        // Consumer label: its language is unknown, so no claim — the
        // English word "Arabic" must not be handed to an Arabic voice.
        expect(opts[1].textContent?.trim()).toBe("Arabic");
        expect(opts[1].getAttribute("lang")).toBeNull();
    });

    test("§7.32 a repeated typeahead character cycles through its matches", async () => {
        const { list: listEl } = await openPicker(["l1", "l2", "l3", "l4"], {
            "locale-labels": JSON.stringify({
                l1: "Dark",
                l2: "Dim",
                l3: "Dracula",
                l4: "Light",
            }),
            "default-value": "l4",
        });
        press(listEl, "d");
        expect(active(listEl)).toBe("Dark");
        press(listEl, "d");
        expect(active(listEl)).toBe("Dim");
        press(listEl, "d");
        expect(active(listEl)).toBe("Dracula");
    });

    test("§7.33 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `x${String(i).padStart(2, "0")}`);
        const labels = Object.fromEntries(many.map((l) => [l, l.toUpperCase()]));
        const { list: listEl } = await openPicker(many, {
            "locale-labels": JSON.stringify(labels),
        });
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("X10");
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("X20");
        press(listEl, "PageDown");
        expect(active(listEl)).toBe("X24");
        press(listEl, "PageUp");
        expect(active(listEl)).toBe("X14");
    });

    test("§7.34 an empty list opens without aria-activedescendant", async () => {
        const { list: listEl } = await openPicker([]);
        expect(listEl.hasAttribute("hidden")).toBe(false);
        expect(listEl.getAttribute("aria-activedescendant")).toBeNull();
    });

    test("§7.36 opening the listbox, closing via Escape, and closing via Tab all pass preventScroll", async () => {
        const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
        const { button: btn, list: listEl } = await openPicker();
        expect(document.activeElement).toBe(listEl);
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        press(listEl, "Escape");
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        click(btn);
        await flush();
        press(list(), "Tab");
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        focusSpy.mockRestore();
    });
});

describe("LocalePicker — idempotent apply (§7.35)", () => {
    test("§7.35 a listener that mirrors the value back does not re-enter apply", async () => {
        // Built by hand, not via mount(): the listener has to be attached
        // before the element connects, because connecting applies the
        // initial locale.
        const el = document.createElement("locale-picker") as LocalePicker;
        el.setAttribute("label", "Language");
        el.setAttribute("locales", LOCALES.join(","));
        let calls = 0;
        el.addEventListener("localechange", (event) => {
            calls += 1;
            if (calls > 50) return; // stop a runaway before the stack blows
            // The natural consumer reflex: keep app state and the element
            // in step. `setAttribute` fires attributeChangedCallback even
            // when the value is unchanged, so without the guard this
            // recurses forever.
            el.setAttribute("value", (event as CustomEvent).detail.locale);
        });
        document.body.appendChild(el);
        await flush();
        expect(calls).toBe(1);

        pick("fr");
        await flush();
        expect(calls).toBe(2);
        expect(el.getAttribute("value")).toBe("fr");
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
        const el = document.createElement("locale-picker");
        el.setAttribute("label", "Choose a language");
        el.setAttribute("locales", "en,cy");
        document.body.appendChild(el);
        try {
            const icon = el.querySelector(".locale-picker-icon") as HTMLElement;
            icon.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
            await Promise.resolve();
            const button = el.querySelector(".locale-picker-button")!;
            expect(button.getAttribute("aria-expanded")).toBe("true");
            expect(el.querySelector(".locale-picker-list")!.hasAttribute("hidden")).toBe(false);
        } finally {
            el.remove();
        }
    });
});

describe("<locale-picker> — tooltip (§7.37–§7.43)", () => {
    function setup() {
        mount({ label: "Language", locales: LOCALES.join(",") });
        const btn = document.body.querySelector<HTMLButtonElement>(".locale-picker-button")!;
        const tip = document.body.querySelector<HTMLElement>(".locale-picker-tooltip")!;
        return { btn, tip };
    }
    const fire = (el: Element, type: string): void => {
        el.dispatchEvent(new MouseEvent(type, { bubbles: false }));
    };

    test("§7.37 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { btn, tip } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe(btn.getAttribute("aria-label"));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toMatch(/-tooltip$/);
        expect(btn.hasAttribute("aria-describedby")).toBe(false);
        expect(btn.nextElementSibling).toBe(tip);
    });

    test("§7.37 the tooltip text follows a label change", () => {
        setup();
        const el = document.body.querySelector<HTMLElement>("locale-picker")!;
        el.setAttribute("label", "Renamed");
        const t2 = document.body.querySelector<HTMLElement>(".locale-picker-tooltip")!;
        expect(t2.textContent).toBe("Renamed");
    });

    test("§7.38 pointer over the button shows it; leaving hides it", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(btn, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.39 it stays visible while the pointer is over the tooltip itself", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        fire(btn, "mouseleave");
        fire(tip, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.40 keyboard focus shows it; blur hides it", () => {
        const { btn, tip } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(btn, "matches").mockImplementation((q) => q === ":focus-visible");
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(false);
        btn.blur();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.40 mouse-induced focus (not :focus-visible) does not show it", () => {
        const { btn, tip } = setup();
        vi.spyOn(btn, "matches").mockReturnValue(false);
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.41 Escape dismisses it without moving focus; re-entering shows it again", () => {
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

    test("§7.42 it is never shown while the listbox is open", () => {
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

    test("§7.43 pointer hover alone shows it; Escape on document.body or another element dismisses it without moving focus", () => {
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

    test("§7.43 the document Escape listener exists only while the tooltip is visible (no leak, no double-add)", () => {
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
        document.body.querySelector("locale-picker")!.remove();
        expect(keydownCalls(remove).length).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("<locale-picker> — open state and disabled", () => {
    function make(
        attrs: Record<string, string> = {},
    ): HTMLElement & { open: boolean; disabled: boolean; onOpenChange?: (o: boolean) => void } {
        const el = document.createElement("locale-picker") as HTMLElement & {
            open: boolean;
            disabled: boolean;
            onOpenChange?: (o: boolean) => void;
        };
        el.setAttribute("label", "Language");
        el.setAttribute("locales", "en,fr,ar");
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        document.body.appendChild(el);
        return el;
    }
    const button = (el: HTMLElement) =>
        el.querySelector<HTMLButtonElement>(".locale-picker-button")!;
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
