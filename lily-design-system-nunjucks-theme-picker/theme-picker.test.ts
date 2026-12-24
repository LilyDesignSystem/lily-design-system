// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import {
    autoInit,
    initThemePicker,
    matchSystemTheme,
    normaliseThemesUrl,
    themeHref,
    themeName,
} from "./theme-picker.client.js";

// ---------------------------------------------------------------------
// Nunjucks env that can resolve `./theme-picker.njk` from this dir.
// ---------------------------------------------------------------------

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const env = nunjucks.configure(__dirname, {
    autoescape: true,
    throwOnUndefined: false,
    trimBlocks: true,
    lstripBlocks: true,
});

// In the order the picker lists them: alphabetical by the name shown (spec/theme-picker, "Order of themes").
const THEMES = ["abyss", "dark", "light"];
const URL_TRAILING = "/assets/themes/";
const URL_NO_TRAILING = "/assets/themes";

function renderMacro(opts: Record<string, unknown>): string {
    const src = `{% from "./theme-picker.njk" import themePicker %}` + `{{ themePicker(opts) }}`;
    return env.renderString(src, { opts });
}

function renderMacroWithCaller(opts: Record<string, unknown>, body: string): string {
    const src =
        `{% from "./theme-picker.njk" import themePicker %}` +
        `{% call themePicker(opts) %}${body}{% endcall %}`;
    return env.renderString(src, { opts });
}

function mountIntoBody(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.querySelector("[data-lily-theme-picker-root]") as HTMLElement;
}

type Parts = {
    root: HTMLElement;
    button: HTMLButtonElement;
    list: HTMLElement;
    options: HTMLElement[];
    input: HTMLInputElement;
};

function partsOf(root: HTMLElement): Parts {
    return {
        root,
        button: root.querySelector(".theme-picker-button") as HTMLButtonElement,
        list: root.querySelector(".theme-picker-list") as HTMLElement,
        options: Array.from(root.querySelectorAll<HTMLElement>(".theme-picker-option")),
        input: root.querySelector("[data-lily-theme-picker-input]") as HTMLInputElement,
    };
}

/** Render + mount + init in one step, returning the DOM parts. */
function setup(opts: Record<string, unknown> = {}, initOpts: Record<string, unknown> = {}) {
    const root = mountIntoBody(
        renderMacro({
            label: "Theme",
            themesUrl: URL_TRAILING,
            themes: THEMES,
            ...opts,
        }),
    );
    const controller = initThemePicker(root, initOpts);
    return { ...partsOf(root), controller };
}

function key(el: Element, k: string, init: KeyboardEventInit = {}) {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, ...init }));
}

function click(el: Element) {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

/**
 * Run `fn` with a stubbed `window.matchMedia` that reports the given
 * `prefers-color-scheme: dark` answer, then restore jsdom's ambient
 * state (which is: no matchMedia at all).
 */
function withMatchMedia(prefersDark: boolean, fn: () => void) {
    const had = Object.prototype.hasOwnProperty.call(window, "matchMedia");
    const original = (window as unknown as { matchMedia?: unknown }).matchMedia;
    (window as unknown as { matchMedia: unknown }).matchMedia = (query: string) => ({
        matches: query.includes("dark") ? prefersDark : !prefersDark,
        media: query,
    });
    try {
        fn();
    } finally {
        if (had) {
            (window as unknown as { matchMedia: unknown }).matchMedia = original;
        } else {
            delete (window as unknown as { matchMedia?: unknown }).matchMedia;
        }
    }
}

function getManagedLink(name = "theme"): HTMLLinkElement | null {
    return document.head.querySelector<HTMLLinkElement>(`link[data-lily-theme-picker="${name}"]`);
}

beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.head.querySelectorAll("link[data-lily-theme-picker]").forEach((n) => n.remove());
    document.body.innerHTML = "";
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
});

describe("ThemePicker — macro markup contract (§7.1–§7.6)", () => {
    test("§7.1 macro renders a div root containing a button that controls a listbox", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("theme-picker")).toBe(true);

        const { button, list } = partsOf(root);
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("aria-haspopup")).toBe("listbox");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(button.getAttribute("aria-controls")).toBe(list.id);
        expect(list.getAttribute("role")).toBe("listbox");
        expect(list.getAttribute("tabindex")).toBe("-1");
    });

    test("§7.1 the button renders the default SVG icon, hidden from assistive tech", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        const icon = root.querySelector(".theme-picker-icon") as SVGElement;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("circle")).toBeTruthy();
        // The icon must never be the accessible name.
        expect(root.querySelector(".theme-picker-button")!.textContent).not.toBe(
            root.querySelector(".theme-picker-button")!.getAttribute("aria-label"),
        );
    });

    test("§7.2 aria-label names both the button and the listbox", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Choose theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        const { button, list } = partsOf(root);
        expect(button.getAttribute("aria-label")).toBe("Choose theme");
        expect(list.getAttribute("aria-label")).toBe("Choose theme");
    });

    test("§7.3 one option per theme; the hidden input carries the supplied name", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                name: "appearance",
            }),
        );
        const { options, input } = partsOf(root);
        expect(options.length).toBe(THEMES.length);
        expect(input.type).toBe("hidden");
        expect(input.name).toBe("appearance");
    });

    test("§7.4 each option carries the slug on data-value and a stable unique id", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        const { options } = partsOf(root);
        expect(options.map((o) => o.getAttribute("data-value"))).toEqual(THEMES);

        const ids = options.map((o) => o.id);
        // Unique, non-empty, and deterministic (no Math.random / Date.now).
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids.every((id) => id.length > 0)).toBe(true);

        const again = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        expect(partsOf(again).options.map((o) => o.id)).toEqual(ids);
    });

    test("§7.4 an explicit id namespaces the listbox and its options", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                id: "sidebar-theme",
            }),
        );
        const { list, options } = partsOf(root);
        expect(list.id).toBe("sidebar-theme-list");
        expect(options[0].id).toBe("sidebar-theme-option-0");
    });

    test("§7.5 default labels title-case the slug (no 'default' string)", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: ["light", "dark"],
            }),
        );
        const text = root.textContent || "";
        expect(text).toMatch(/Light/);
        expect(text).toMatch(/Dark/);
        expect(text).not.toMatch(/default/i);
    });

    test("§7.6 themeLabels override the default title-case label", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: ["light", "dark"],
                themeLabels: { light: "Bright", dark: "Midnight" },
            }),
        );
        const text = root.textContent || "";
        expect(text).toMatch(/Bright/);
        expect(text).toMatch(/Midnight/);
    });

    test("fallbackLabels name a slug that themeLabels leaves out, and themeLabels still win", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: ["ibm-carbon", "sap-fiori", "light"],
                themeLabels: { "sap-fiori": "Fiori" },
                fallbackLabels: { "ibm-carbon": "IBM Carbon", "sap-fiori": "SAP Fiori" },
            }),
        );
        const text = [...root.querySelectorAll(".theme-picker-option")].map((o) =>
            o.textContent?.trim(),
        );
        // Sorted by the name shown: the consumer's "Fiori" sorts under F, before "IBM Carbon".
        expect(text).toEqual(["Fiori", "IBM Carbon", "Light"]);
    });
});

describe("ThemePicker — server-rendered listbox state (§7.14–§7.16)", () => {
    // These replace the retired "only the placeholder is selected"
    // regression guard: there is no placeholder and no <select> any more,
    // so the meaningful pre-hydration invariants are (a) the listbox is
    // closed and (b) exactly one option is marked selected.

    test("§7.14 the listbox renders hidden and the button collapsed, before any JS runs", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                value: "abyss",
            }),
        );
        const { button, list } = partsOf(root);
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        // Nothing is "active" until the listbox opens.
        expect(list.hasAttribute("aria-activedescendant")).toBe(false);
        expect(root.querySelector("[data-active]")).toBeNull();
    });

    test("§7.15 exactly one option is aria-selected in the server markup, and it is opts.value", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                value: "abyss",
            }),
        );
        const { options } = partsOf(root);
        const selected = options.filter((o) => o.getAttribute("aria-selected") === "true");
        expect(selected.length).toBe(1);
        expect(selected[0].getAttribute("data-value")).toBe("abyss");
        // Every other option is explicitly false, never absent.
        expect(options.every((o) => o.hasAttribute("aria-selected"))).toBe(true);
    });

    test("§7.15 with no value, the server marks 'light' selected; without 'light', the first theme", () => {
        const withLight = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        expect(
            partsOf(withLight)
                .options.find((o) => o.getAttribute("aria-selected") === "true")!
                .getAttribute("data-value"),
        ).toBe("light");

        const withoutLight = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: ["abyss", "dark"],
            }),
        );
        expect(
            partsOf(withoutLight)
                .options.find((o) => o.getAttribute("aria-selected") === "true")!
                .getAttribute("data-value"),
        ).toBe("abyss");
    });

    test("§7.16 the hidden input is pre-filled server-side so a no-JS form submit still carries a theme", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                value: "dark",
            }),
        );
        expect(partsOf(root).input.value).toBe("dark");
    });
});

describe("ThemePicker — keyboard contract (APG listbox, §7.20–§7.24)", () => {
    test("§7.20 ArrowDown, Enter and Space all open the listbox and focus it", () => {
        for (const k of ["ArrowDown", "Enter", " "]) {
            const { button, list } = setup();
            key(button, k);
            expect(list.hasAttribute("hidden")).toBe(false);
            expect(button.getAttribute("aria-expanded")).toBe("true");
            expect(document.activeElement).toBe(list);
        }
    });

    test("§7.20 ArrowUp opens with the last option active", () => {
        const { button, list, options } = setup();
        key(button, "ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[THEMES.length - 1].id);
    });

    test("§7.21 opening puts the active descendant on the selected theme", () => {
        // "light" resolves as the initial theme, and is the last of the sorted three.
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        const last = THEMES.length - 1;
        expect(list.getAttribute("aria-activedescendant")).toBe(options[last].id);
        expect(options[last].hasAttribute("data-active")).toBe(true);
    });

    test("§7.21 ArrowDown / ArrowUp move the active descendant and clamp", () => {
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        // The list opens on the selected option, "light", the last of the sorted three: down clamps there.
        const last = THEMES.length - 1;
        key(list, "ArrowDown");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[last].id);
        key(list, "ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[last - 1].id);
        key(list, "ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[0].id);
        // Clamps at the top rather than wrapping.
        key(list, "ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[0].id);
        // ...and at the bottom.
        key(list, "End");
        key(list, "ArrowDown");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[THEMES.length - 1].id);
    });

    test("§7.21 Home and End jump to the first and last option", () => {
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        key(list, "End");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[THEMES.length - 1].id);
        key(list, "Home");
        expect(list.getAttribute("aria-activedescendant")).toBe(options[0].id);
    });

    test("§7.22 Enter selects the active option, applies it, closes, and returns focus", () => {
        const onChange = vi.fn();
        const { button, list, input } = setup({}, { onChange });
        key(button, "ArrowDown");
        // Open on "light" (last), move up to "dark".
        key(list, "ArrowUp");
        key(list, "Enter");
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.dataset.theme).toBe("dark");
        expect(input.value).toBe("dark");
        expect(onChange).toHaveBeenLastCalledWith("dark", "dark");
        expect(document.activeElement).toBe(button);
    });

    test("§7.22 Space also selects the active option", () => {
        const { button, list } = setup();
        key(button, "ArrowDown");
        key(list, "Home");
        key(list, " ");
        expect(document.documentElement.dataset.theme).toBe("abyss");
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.23 Escape closes and returns focus without changing the theme", () => {
        const onChange = vi.fn();
        const { button, list } = setup({}, { onChange });
        onChange.mockClear(); // ignore the initial apply
        key(button, "ArrowDown");
        key(list, "ArrowDown");
        key(list, "Escape");
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset.theme).toBe("light");
        expect(onChange).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(button);
    });

    test("§7.23 Tab closes and puts focus on the button so the default Tab proceeds from the picker", () => {
        const { button, list } = setup();
        key(button, "ArrowDown");
        expect(document.activeElement).toBe(list);
        key(list, "Tab");
        expect(list.hasAttribute("hidden")).toBe(true);
        // Focus sits on the button — not <body>, which is where it lands
        // when the focused list is hidden first, sending the browser's
        // default Tab back to the top of the document.
        expect(document.activeElement).toBe(button);
    });

    test("§7.24 typeahead moves the active descendant by label prefix", () => {
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        key(list, "a"); // "Abyss", the first of the sorted three
        expect(list.getAttribute("aria-activedescendant")).toBe(options[0].id);
    });

    test("§7.24 the typeahead buffer accumulates, then resets after 500ms", () => {
        vi.useFakeTimers();
        try {
            const { button, list, options } = setup();
            key(button, "ArrowDown");
            // "da" matches only "Dark".
            key(list, "d");
            key(list, "a");
            expect(list.getAttribute("aria-activedescendant")).toBe(options[1].id);
            // After the reset window, a lone "a" starts a fresh search.
            vi.advanceTimersByTime(600);
            key(list, "a");
            expect(list.getAttribute("aria-activedescendant")).toBe(options[0].id);
        } finally {
            vi.useRealTimers();
        }
    });

    test("§7.24 modifier chords are not treated as typeahead", () => {
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        key(list, "a", { ctrlKey: true });
        // Unmoved: still on the selected option, "light", the last of the sorted three.
        expect(list.getAttribute("aria-activedescendant")).toBe(options[THEMES.length - 1].id);
    });

    test("§7.24 clicking an option selects it, applies it, and closes the listbox", () => {
        const { button, list, options } = setup();
        click(button);
        click(options[0]);
        expect(document.documentElement.dataset.theme).toBe("abyss");
        // A pointer selection closes, exactly as Enter does. The asymmetry
        // would be invisible to a consumer reading the DOM: a stale
        // aria-expanded over a hidden list makes every later click miss the
        // options.
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    test("§7.24 clicking the button toggles the listbox shut again", () => {
        const { button, list } = setup();
        click(button);
        expect(list.hasAttribute("hidden")).toBe(false);
        click(button);
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.24 clicking outside the root closes the listbox", () => {
        const { button, list } = setup();
        const outside = document.createElement("p");
        document.body.appendChild(outside);
        click(button);
        expect(list.hasAttribute("hidden")).toBe(false);
        click(outside);
        expect(list.hasAttribute("hidden")).toBe(true);
        outside.remove();
    });

    test("§7.24 focus leaving the root closes the listbox", () => {
        const { root, button, list } = setup();
        const outside = document.createElement("button");
        document.body.appendChild(outside);
        key(button, "ArrowDown");
        expect(list.hasAttribute("hidden")).toBe(false);
        root.dispatchEvent(
            new FocusEvent("focusout", {
                bubbles: true,
                relatedTarget: outside,
            }),
        );
        expect(list.hasAttribute("hidden")).toBe(true);
        outside.remove();
    });

    test("§7.24 aria-selected follows the applied theme, not merely the active option", () => {
        const { button, list, options } = setup();
        key(button, "ArrowDown");
        key(list, "ArrowUp"); // active = dark, but not chosen yet
        expect(options[2].getAttribute("aria-selected")).toBe("true");
        expect(options[1].getAttribute("aria-selected")).toBe("false");
        key(list, "Enter");
        expect(options[2].getAttribute("aria-selected")).toBe("false");
        expect(options[1].getAttribute("aria-selected")).toBe("true");
    });
});

describe("ThemePicker — pure helpers (§7.12)", () => {
    test("§7.12 normaliseThemesUrl keeps an existing trailing slash", () => {
        expect(normaliseThemesUrl("/a/")).toBe("/a/");
    });

    test("§7.12 normaliseThemesUrl appends a missing trailing slash", () => {
        expect(normaliseThemesUrl("/a")).toBe("/a/");
    });

    test("§7.12 themeHref builds the href", () => {
        expect(themeHref("/a", "light", ".css")).toBe("/a/light.css");
        expect(themeHref("/a/", "light", ".css")).toBe("/a/light.css");
    });

    test("§7.25 themeName title-cases each hyphen-separated word", () => {
        expect(themeName("light")).toBe("Light");
        expect(themeName("high-contrast")).toBe("High Contrast");
        expect(themeName("united-kingdom-national-health-service-england-for-patients")).toBe(
            "United Kingdom National Health Service England For Patients",
        );
    });

    test("§7.25 themeName is the JS statement of the rule the macro renders", () => {
        // A Nunjucks macro cannot call into the client module, so the two
        // implementations are held in agreement by this test rather than
        // by delegation.
        const slugs = ["light", "dark", "high-contrast", "solarized-dark"];
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: slugs,
            }),
        );
        // The same names, in the macro's sorted order.
        expect(partsOf(root).options.map((o) => (o.textContent || "").trim())).toEqual(
            slugs.map(themeName).sort((a, b) => a.localeCompare(b, "en")),
        );
    });

    test("§7.26 matchSystemTheme resolves the dark preference", () => {
        withMatchMedia(true, () => {
            expect(matchSystemTheme(["light", "dark"])).toBe("dark");
        });
    });

    test("§7.26 matchSystemTheme resolves the light preference", () => {
        withMatchMedia(false, () => {
            expect(matchSystemTheme(["light", "dark"])).toBe("light");
        });
    });

    test("§7.26 matchSystemTheme returns '' when the resolved slug is absent", () => {
        withMatchMedia(true, () => {
            expect(matchSystemTheme(["abyss", "light"])).toBe("");
        });
        withMatchMedia(false, () => {
            expect(matchSystemTheme(["abyss", "dark"])).toBe("");
        });
    });

    test("§7.26 matchSystemTheme returns '' when matchMedia is unavailable (SSR / jsdom)", () => {
        // jsdom 31.3 implements matchMedia; an older browser or a server does not.
        vi.stubGlobal("matchMedia", undefined);
        try {
            expect(matchSystemTheme(["light", "dark"])).toBe("");
        } finally {
            vi.unstubAllGlobals();
        }
    });
});

describe("ThemePicker — system-preference detection (§7.27)", () => {
    test("§7.27 detectFromSystem resolves the initial theme when nothing else does", () => {
        withMatchMedia(true, () => {
            setup({ detectFromSystem: true });
            expect(document.documentElement.dataset.theme).toBe("dark");
        });
    });

    test("§7.27 detection is off unless opted in", () => {
        withMatchMedia(true, () => {
            setup();
            // Falls through detection to the "light" fallback.
            expect(document.documentElement.dataset.theme).toBe("light");
        });
    });

    test("§7.27 storage beats detection", () => {
        localStorage.setItem("lily-theme", "abyss");
        withMatchMedia(true, () => {
            setup({ detectFromSystem: true, storageKey: "lily-theme" });
            expect(document.documentElement.dataset.theme).toBe("abyss");
        });
    });

    test("§7.27 detection beats defaultValue", () => {
        withMatchMedia(true, () => {
            setup({ detectFromSystem: true, defaultValue: "abyss" });
            expect(document.documentElement.dataset.theme).toBe("dark");
        });
    });

    test("§7.27 the macro emits the detect flag; detection never affects server markup", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                detectFromSystem: true,
            }),
        );
        expect(root.getAttribute("data-lily-theme-picker-detect-from-system")).toBe("true");
        // matchMedia does not exist at render time, so the server-rendered
        // aria-selected still resolves value/defaultValue/"light"/first.
        const selected = partsOf(root).options.filter(
            (o) => o.getAttribute("aria-selected") === "true",
        );
        expect(selected.length).toBe(1);
        expect(selected[0].getAttribute("data-value")).toBe("light");
    });

    test("§7.27 the flag defaults to false", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        expect(root.getAttribute("data-lily-theme-picker-detect-from-system")).toBe("false");
    });
});

describe("ThemePicker — initial-value precedence (§7.28)", () => {
    // BREAKING (Unreleased): `value` now beats storage. Before this
    // change a consumer who resolved the theme on the server and passed
    // it as opts.value had it silently overridden by stale localStorage
    // — the exact SSR case this catalog exists for.

    test("§7.28 opts.value beats a conflicting localStorage entry", () => {
        localStorage.setItem("lily-theme", "abyss");
        setup({ value: "dark", storageKey: "lily-theme" });
        expect(document.documentElement.dataset.theme).toBe("dark");
        // ...and nothing is written on load (§5.8): storage changes only when the choice does.
        expect(localStorage.getItem("lily-theme")).toBe("abyss");
    });

    test("§7.29 warns once when value and storage disagree", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        localStorage.setItem("lily-theme", "abyss");
        setup({ value: "dark", storageKey: "lily-theme" });
        expect(warn).toHaveBeenCalledTimes(1);
        const msg = String(warn.mock.calls[0][0]);
        // Names both values and points at the version, so the reader can
        // tell what changed without digging.
        expect(msg).toContain("dark");
        expect(msg).toContain("abyss");
        expect(msg).toContain("0.4.0");
        warn.mockRestore();
    });

    test("§7.29 stays silent when value and storage agree", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        localStorage.setItem("lily-theme", "dark");
        setup({ value: "dark", storageKey: "lily-theme" });
        expect(warn).not.toHaveBeenCalled();
        warn.mockRestore();
    });

    test("§7.29 stays silent when only one of the two is set", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        setup({ value: "dark" });
        localStorage.setItem("lily-theme", "abyss");
        setup({ storageKey: "lily-theme" });
        // Neither case changed behaviour in 0.4.0, so neither warrants noise.
        expect(warn).not.toHaveBeenCalled();
        warn.mockRestore();
    });

    test("§7.28 storage still applies when opts.value is absent", () => {
        localStorage.setItem("lily-theme", "abyss");
        setup({ storageKey: "lily-theme" });
        expect(document.documentElement.dataset.theme).toBe("abyss");
    });

    test("§7.28 the full order is value > storage > detection > default > 'light' > first", () => {
        // default beats "light"
        setup({ defaultValue: "abyss" });
        expect(document.documentElement.dataset.theme).toBe("abyss");

        // "light" beats first-option
        document.documentElement.removeAttribute("data-theme");
        setup({ themes: ["abyss", "light", "dark"] });
        expect(document.documentElement.dataset.theme).toBe("light");

        // first-option is the last resort
        document.documentElement.removeAttribute("data-theme");
        setup({ themes: ["abyss", "dark"] });
        expect(document.documentElement.dataset.theme).toBe("abyss");
    });
});

describe("ThemePicker — client.js lifecycle (§7.7–§7.11, §7.13)", () => {
    test("§7.7 initThemePicker injects a managed <link> with the resolved href", () => {
        setup();
        const link = getManagedLink();
        expect(link).not.toBeNull();
        expect(link!.rel).toBe("stylesheet");
        expect(link!.getAttribute("href")).toBe("/assets/themes/light.css");
    });

    test("§7.8 initial apply sets data-theme on documentElement", () => {
        setup();
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("§7.9 choosing an option updates href, data-theme, the hidden input, and fires onChange", () => {
        const onChange = vi.fn();
        const { button, options, input } = setup({}, { onChange });
        click(button);
        click(options[0]);
        expect(document.documentElement.dataset.theme).toBe("abyss");
        expect(getManagedLink()!.getAttribute("href")).toBe("/assets/themes/abyss.css");
        expect(input.value).toBe("abyss");
        expect(onChange).toHaveBeenLastCalledWith("abyss", "abyss");
    });

    test("§7.10 persists to localStorage and reads back on a fresh init", () => {
        const { controller } = setup({ storageKey: "lily-theme" });
        controller.setTheme("dark");
        expect(localStorage.getItem("lily-theme")).toBe("dark");
        controller.destroy();
        document.documentElement.removeAttribute("data-theme");
        document.head.querySelectorAll("link[data-lily-theme-picker]").forEach((n) => n.remove());

        setup({ storageKey: "lily-theme" });
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    test("ignores a stored value that is not one of its themes", () => {
        localStorage.setItem("lily-theme", "not-a-theme");
        setup({ storageKey: "lily-theme" });
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("§7.11 themesUrl without trailing slash still yields one slash", () => {
        setup({ themesUrl: URL_NO_TRAILING });
        expect(getManagedLink()!.getAttribute("href")).toBe("/assets/themes/light.css");
    });

    test("§7.13 extra attributes spread onto the root div", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                attributes: { "data-testid": "tp" },
            }),
        );
        expect(root.getAttribute("data-testid")).toBe("tp");
    });

    test("§7.17 opts.value is carried on data-lily-theme-picker-value and resolves the initial theme", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                value: "abyss",
                defaultValue: "dark",
            }),
        );
        expect(root.getAttribute("data-lily-theme-picker-value")).toBe("abyss");
        initThemePicker(root);
        expect(document.documentElement.dataset.theme).toBe("abyss");
    });

    test("§7.18 the value data attribute is omitted entirely when opts.value is unset", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
            }),
        );
        expect(root.hasAttribute("data-lily-theme-picker-value")).toBe(false);
    });

    test("§7.19 a call block replaces the glyph inside the button", () => {
        const root = mountIntoBody(
            renderMacroWithCaller(
                {
                    label: "Theme",
                    themesUrl: URL_TRAILING,
                    themes: THEMES,
                },
                `<span class="my-glyph" aria-hidden="true">T</span>`,
            ),
        );
        const { button } = partsOf(root);
        expect(button.querySelector(".my-glyph")).not.toBeNull();
        expect(button.querySelector(".theme-picker-icon")).toBeNull();
        // The accessible name still comes from aria-label, not the glyph.
        expect(button.getAttribute("aria-label")).toBe("Theme");
    });

    test("§7.13 destroy() detaches the listeners", () => {
        const { button, list, controller } = setup();
        controller.destroy();
        key(button, "ArrowDown");
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("autoInit wires every root on the page", () => {
        const html1 = renderMacro({
            label: "Theme A",
            themesUrl: URL_TRAILING,
            themes: THEMES,
            name: "a",
        });
        const html2 = renderMacro({
            label: "Theme B",
            themesUrl: URL_TRAILING,
            themes: ["light", "dark"],
            name: "b",
        });
        document.body.innerHTML = html1 + html2;
        const controllers = autoInit();
        expect(controllers.length).toBe(2);
        expect(getManagedLink("a")).not.toBeNull();
        expect(getManagedLink("b")).not.toBeNull();
        // Distinct names give distinct id namespaces, so the two listboxes
        // do not collide.
        const lists = document.querySelectorAll(".theme-picker-list");
        expect(lists[0].id).not.toBe(lists[1].id);
    });
});

describe("ThemePicker — accessibility hardening (§7.29–§7.32; canonical Svelte §7.21–§7.24)", () => {
    function openPicker(themes: string[] = THEMES) {
        const { button, list } = setup({ themes });
        click(button);
        return { button, list };
    }

    const active = (list: HTMLElement) => list.querySelector("[data-active]")?.textContent?.trim();

    test("§7.29 Tab from the open list puts focus on the button before closing", () => {
        const { button, list } = openPicker();
        expect(document.activeElement).toBe(list);
        key(list, "Tab");
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first, sending the
        // next Tab to the top of the document.
        expect(document.activeElement).toBe(button);
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.30 a repeated typeahead character cycles through its matches", () => {
        const { list } = openPicker(["dark", "dim", "dracula", "light"]);
        // The initial value resolves to "light", so the cursor opens there.
        key(list, "d");
        expect(active(list)).toBe("Dark");
        key(list, "d");
        expect(active(list)).toBe("Dim");
        key(list, "d");
        expect(active(list)).toBe("Dracula");
    });

    test("§7.30 a multi-character buffer refines the match from the active option", () => {
        const { list } = openPicker(["dark", "dim", "dracula", "light"]);
        key(list, "d");
        key(list, "r");
        expect(active(list)).toBe("Dracula");
    });

    test("§7.31 PageUp and PageDown move the cursor by ten, clamped", () => {
        const many = Array.from({ length: 25 }, (_, i) => `t${String(i).padStart(2, "0")}`);
        const { list } = openPicker(many);
        key(list, "PageDown");
        expect(active(list)).toBe("T10");
        key(list, "PageDown");
        expect(active(list)).toBe("T20");
        key(list, "PageDown");
        expect(active(list)).toBe("T24");
        key(list, "PageUp");
        expect(active(list)).toBe("T14");
    });

    test("§7.32 an empty list opens without aria-activedescendant", () => {
        const { list } = openPicker([]);
        expect(list.hasAttribute("hidden")).toBe(false);
        expect(list.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("initThemePicker — idempotent apply (§7.33)", () => {
    test("§7.33 an onChange that mirrors the value back does not re-enter apply", () => {
        const calls: string[] = [];
        let controller: { setTheme: (slug: string) => void } | undefined;
        const parts = setup(
            {},
            {
                onChange: (slug: string) => {
                    calls.push(slug);
                    if (calls.length > 50) return; // stop a runaway
                    // `setTheme` is `applyTheme`, so mirroring the value back here
                    // re-enters it; the guard is what terminates that.
                    controller?.setTheme(slug);
                },
            },
        );
        controller = parts.controller;
        expect(calls).toEqual(["light"]);

        click(parts.button);
        click(parts.options[THEMES.indexOf("abyss")]);
        expect(calls).toEqual(["light", "abyss"]);
        expect(parts.button.getAttribute("aria-expanded")).toBe("false");
        expect(parts.list.hasAttribute("hidden")).toBe(true);
    });
});

// =====================================================================
// Tooltip (§7.34–§7.40): purely visual, hoverable, never over the popup
// =====================================================================

describe("ThemePicker — tooltip (§7.34–§7.41)", () => {
    function tooltipSetup() {
        const { root } = setup();
        const button = root.querySelector(".theme-picker-button") as HTMLButtonElement;
        const tip = root.querySelector(".theme-picker-tooltip") as HTMLElement;
        return { root, button, tip };
    }
    const mouse = (el: Element, type: string) =>
        el.dispatchEvent(new window.MouseEvent(type, { bubbles: false }));
    const flushObservers = () => new Promise<void>((r) => setTimeout(r, 0));

    test("§7.34 renders a role=tooltip sibling right after the button holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { root, button, tip } = tooltipSetup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.tagName).toBe("DIV");
        expect(tip.textContent).toBe(button.getAttribute("aria-label"));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(root.querySelectorAll("#" + tip.id)).toHaveLength(1);
        expect(button.nextElementSibling).toBe(tip);
        expect(button.hasAttribute("aria-describedby")).toBe(false);
    });

    test("§7.35 pointer over the button shows it; leaving hides it", () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(button, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.36 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        mouse(button, "mouseleave");
        mouse(tip, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.37 keyboard focus shows it; blur hides it", () => {
        const { button, tip } = tooltipSetup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((q) => q === ":focus-visible");
        button.focus();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.blur();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.37 mouse-induced focus (not :focus-visible) does not show it", () => {
        const { button, tip } = tooltipSetup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.38 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { button, tip } = tooltipSetup();
        button.focus();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        mouse(button, "mouseleave");
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.39 it is never shown while the listbox is open", async () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
        await flushObservers();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.40 initialising twice does not double-wire the tooltip", () => {
        const { root, button, tip } = tooltipSetup();
        const add = vi.spyOn(button, "addEventListener");
        const remove = vi.spyOn(button, "removeEventListener");
        // A second init of the same root replaces, not adds to, the first
        // tooltip wiring: the old listeners come off as the new ones go on.
        initThemePicker(root);
        const count = (spy: typeof add) =>
            spy.mock.calls.filter((c) => c[0] === "mouseenter").length;
        expect(count(add)).toBe(1);
        expect(count(remove)).toBe(1);
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(button, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        add.mockRestore();
        remove.mockRestore();
    });

    test("§7.41 pointer hover shows the tooltip with focus elsewhere; Escape on document.body dismisses it", () => {
        const { button, tip } = tooltipSetup();
        const other = document.createElement("div");
        other.tabIndex = -1;
        document.body.appendChild(other);
        other.focus();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(document.activeElement).not.toBe(button);
        const esc = () =>
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        const ev = esc();
        document.body.dispatchEvent(ev);
        expect(ev.defaultPrevented).toBe(false);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        // Dismissal resets on re-entry, and Escape on another element works too.
        mouse(button, "mouseleave");
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        other.dispatchEvent(esc());
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("§7.41 the document keydown listener exists only while the tooltip is visible and is gone after hide and re-init", () => {
        const { root, button, tip } = tooltipSetup();
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const keydowns = (spy: typeof add) =>
            spy.mock.calls.filter((c) => c[0] === "keydown").length;
        expect(keydowns(add)).toBe(0);
        mouse(button, "mouseenter");
        expect(keydowns(add)).toBe(1);
        mouse(tip, "mouseenter"); // still visible: no second listener
        expect(keydowns(add)).toBe(1);
        mouse(button, "mouseleave");
        mouse(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(keydowns(remove)).toBe(1);
        // Escape while hidden does nothing harmful.
        document.body.dispatchEvent(
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        expect(tip.hasAttribute("hidden")).toBe(true);
        // Re-initialising while visible removes the old listener.
        mouse(button, "mouseenter");
        expect(keydowns(add)).toBe(2);
        initThemePicker(root);
        expect(keydowns(remove)).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("theme-picker (Nunjucks) — open state and disabled", () => {
    const mount = (opts: Record<string, unknown> = {}, init: Record<string, unknown> = {}) => {
        document.body.innerHTML = renderMacro({
            ...{ label: "Theme", themesUrl: "/assets/themes/", themes: THEMES },
            ...opts,
        });
        const root = document.body.querySelector("[data-lily-theme-picker-root]") as HTMLElement;
        const api = init1(root, init);
        return {
            root,
            api,
            button: root.querySelector(".theme-picker-button") as HTMLButtonElement,
        };
    };
    const init1 = initThemePicker;
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

    test("the macro renders open and disabled: open shows the popup, disabled disables the button, disabled wins", () => {
        const open = mount({ open: true });
        expect(open.button.getAttribute("aria-expanded")).toBe("true");
        expect(
            open.root
                .querySelector(".theme-picker-list, .theme-picker-panel")!
                .hasAttribute("hidden"),
        ).toBe(false);
        const disabled = mount({ disabled: true });
        expect(disabled.button.disabled).toBe(true);
        const both = mount({ open: true, disabled: true });
        expect(both.button.disabled).toBe(true);
        expect(both.button.getAttribute("aria-expanded")).toBe("false");
        expect(mount().button.hasAttribute("disabled")).toBe(false);
    });

    test("a popup rendered open starts open and is not reported as a change", async () => {
        const changes: boolean[] = [];
        const { api, button } = mount(
            { open: true },
            { onOpenChange: (o: boolean) => changes.push(o) },
        );
        await settle();
        expect(api.isOpen()).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(changes).toEqual([]);
    });

    test("onOpenChange and the openchange event report each open and close by the user", async () => {
        const calls: boolean[] = [];
        const events: boolean[] = [];
        const { root, button } = mount({}, { onOpenChange: (o: boolean) => calls.push(o) });
        root.addEventListener("openchange", (e) => events.push((e as CustomEvent<boolean>).detail));
        button.click();
        await settle();
        button.click();
        await settle();
        expect(calls).toEqual([true, false]);
        expect(events).toEqual([true, false]);
    });

    test("setOpen opens and closes from outside without moving focus, and reports it", async () => {
        const calls: boolean[] = [];
        const { api, button } = mount({}, { onOpenChange: (o: boolean) => calls.push(o) });
        const before = document.activeElement;
        api.setOpen(true);
        await settle();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(before);
        api.setOpen(false);
        await settle();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(calls).toEqual([true, false]);
    });

    test("setDisabled disables the button and closes an open popup; a disabled picker cannot open", async () => {
        const calls: boolean[] = [];
        const { api, button } = mount({}, { onOpenChange: (o: boolean) => calls.push(o) });
        api.setOpen(true);
        api.setDisabled(true);
        await settle();
        expect(button.disabled).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        api.setOpen(true);
        button.click();
        await settle();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(calls).toEqual([true, false]);
        api.setDisabled(false);
        expect(button.disabled).toBe(false);
    });
});

describe('themePicker — variant="select" (§select, RFC 3 prototype; ported from Svelte)', () => {
    const base = {
        label: "Colour theme",
        themesUrl: URL_TRAILING,
        themes: THEMES,
        variant: "select",
    };
    const managed = () =>
        document.head.querySelector<HTMLLinkElement>('link[data-lily-theme-picker="theme"]');
    function mountSelect(
        opts: Record<string, unknown> = {},
        initOpts: Record<string, unknown> = {},
    ) {
        const root = mountIntoBody(renderMacro({ ...base, ...opts }));
        const api = initThemePicker(root, initOpts);
        return { root, api, select: root.querySelector("select") as HTMLSelectElement };
    }

    test("renders one native <select> named by label, and no button, listbox, tooltip or hidden input", () => {
        const root = mountIntoBody(renderMacro(base));
        const select = root.querySelector("select") as HTMLSelectElement;
        expect(select.classList.contains("theme-picker-select")).toBe(true);
        expect(select.getAttribute("aria-label")).toBe("Colour theme");
        expect(select.name).toBe("theme");
        expect(root.getAttribute("data-variant")).toBe("select");
        expect(root.querySelector("button")).toBeNull();
        expect(root.querySelector('[role="listbox"]')).toBeNull();
        expect(root.querySelector(".theme-picker-tooltip")).toBeNull();
        expect(root.querySelector('input[type="hidden"]')).toBeNull();
    });

    test("labels are params: option text comes from themeLabels or the title-cased slug, never built-in English", () => {
        const root = mountIntoBody(
            renderMacro({ ...base, label: "Thème", themeLabels: { dark: "Sombre" } }),
        );
        const options = [...root.querySelectorAll<HTMLOptionElement>("option.theme-picker-option")];
        // Sorted by the name shown, so "dark", labelled "Sombre", sorts after "Light".
        expect(options.map((o) => o.value)).toEqual(["abyss", "light", "dark"]);
        expect(options.map((o) => o.textContent?.trim())).toEqual(["Abyss", "Light", "Sombre"]);
        expect(root.textContent).not.toMatch(/default/i);
    });

    test("server-rendered markup marks the resolved option selected, before any script", () => {
        const html = renderMacro({ ...base, value: "dark" });
        expect(html).toMatch(/<option class="theme-picker-option" value="dark" selected>/);
        expect((html.match(/ selected>/g) ?? []).length).toBe(1);
    });

    test("the resolved initial value is the selected option and is applied", () => {
        const { select } = mountSelect();
        expect(select.value).toBe("light");
        expect(document.documentElement.getAttribute("data-theme")).toBe("light");
        expect(managed()?.getAttribute("href")).toBe("/assets/themes/light.css");
    });

    test("storage resolves the initial value as in the listbox variant", () => {
        localStorage.setItem("lily-theme", "abyss");
        const { select } = mountSelect({ storageKey: "lily-theme" });
        expect(select.value).toBe("abyss");
        expect(document.documentElement.getAttribute("data-theme")).toBe("abyss");
    });

    test("choosing an option applies the theme, persists it and calls onChange once", () => {
        const onChange = vi.fn();
        const { select } = mountSelect({ storageKey: "lily-theme" }, { onChange });
        onChange.mockClear();
        select.value = "abyss";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        expect(document.documentElement.getAttribute("data-theme")).toBe("abyss");
        expect(managed()?.getAttribute("href")).toBe("/assets/themes/abyss.css");
        expect(localStorage.getItem("lily-theme")).toBe("abyss");
        expect(onChange.mock.calls).toEqual([["abyss", "abyss"]]);
    });

    test("keyboard is the platform's; there is no popup; setTheme and setDisabled work", () => {
        const { api, select } = mountSelect();
        const event = new KeyboardEvent("keydown", {
            key: "ArrowDown",
            bubbles: true,
            cancelable: true,
        });
        select.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(api.isOpen()).toBe(false);
        api.setTheme("dark");
        expect(select.value).toBe("dark");
        api.setDisabled(true);
        expect(select.disabled).toBe(true);
    });

    test("disabled renders the select disabled", () => {
        const root = mountIntoBody(renderMacro({ ...base, disabled: true }));
        expect((root.querySelector("select") as HTMLSelectElement).disabled).toBe(true);
    });

    test("classes and attributes go on the root", () => {
        const root = mountIntoBody(
            renderMacro({ ...base, classes: "header-theme", attributes: { "data-testid": "tp" } }),
        );
        expect(root.className).toBe("theme-picker header-theme");
        expect(root.getAttribute("data-testid")).toBe("tp");
    });
});

describe("theme-picker (Nunjucks) — themeColor (P21-T7)", () => {
    const meta = () => document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    afterEach(() => {
        meta()?.remove();
        document.documentElement.style.removeProperty("--lily-brand");
    });

    test("the macro emits the flag", () => {
        expect(
            renderMacro({ label: "Theme", themesUrl: "/t/", themes: ["light"], themeColor: true }),
        ).toContain('data-lily-theme-picker-theme-color="true"');
        expect(renderMacro({ label: "Theme", themesUrl: "/t/", themes: ["light"] })).toContain(
            'data-lily-theme-picker-theme-color="false"',
        );
    });

    test("off by default: no theme-color tag is written", () => {
        document.documentElement.style.setProperty("--lily-brand", "#005eb8");
        setup({ defaultValue: "dark" });
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()).toBeNull();
    });

    test("on: the tag follows --lily-brand once the stylesheet has loaded", () => {
        setup({ defaultValue: "dark", themeColor: true });
        document.documentElement.style.setProperty("--lily-brand", "#005eb8");
        expect(meta()).toBeNull(); // not before the stylesheet loads
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()?.content).toBe("#005eb8");
    });

    test("on: a theme with no --lily-brand leaves the tag as it was", () => {
        setup({ defaultValue: "dark", themeColor: true });
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()).toBeNull();
    });
});

describe("ThemePicker — viewTransition (P32-T4)", () => {
    type Doc = { startViewTransition?: (update: () => void | Promise<void>) => unknown };
    const realMatchMedia = window.matchMedia;
    afterEach(() => {
        delete (document as unknown as Doc).startViewTransition;
        window.matchMedia = realMatchMedia;
    });
    function allowMotion() {
        window.matchMedia = ((q: string) => ({
            matches: false,
            media: q,
            addEventListener() {},
            removeEventListener() {},
            addListener() {},
            removeListener() {},
        })) as unknown as typeof window.matchMedia;
        const start = vi.fn((update: () => void | Promise<void>) => void update());
        (document as unknown as Doc).startViewTransition = start;
        return start;
    }
    const pause = () => new Promise((r) => setTimeout(r, 0));
    function chooseDark(root: ParentNode) {
        (root.querySelector(".theme-picker-button") as HTMLElement).click();
        const dark = Array.from(root.querySelectorAll<HTMLElement>(".theme-picker-option")).find(
            (o) => o.textContent?.trim() === "Dark",
        )!;
        dark.click();
    }

    test("no transition on first load, one when the theme changes, and the theme applies", async () => {
        const start = allowMotion();
        const root = mountIntoBody(
            renderMacro({
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                defaultValue: "light",
                viewTransition: true,
            }),
        );
        initThemePicker(root);
        await pause();
        expect(start).not.toHaveBeenCalled();
        expect(document.documentElement.getAttribute("data-theme")).toBe("light");
        chooseDark(root);
        await pause();
        expect(start).toHaveBeenCalledTimes(1);
        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });
});
