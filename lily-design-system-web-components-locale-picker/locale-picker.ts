/**
 * `<lily-locale-picker>` — Lily Design System Web Components helper.
 *
 * See `./spec/index.md` for the canonical contract. This file implements
 * the custom-element class but does NOT register it. The `index.ts`
 * barrel registers it on import.
 *
 * The control is an icon button that opens a dropdown listbox
 * (WAI-ARIA APG listbox pattern). It is not a native `<select>`.
 *
 * Depends on `@lilydesignsystem/web-components-headless`'s
 * `<lily-icon-button>` for the trigger button, composed in `#render()`
 * rather than hand-rolled. Imported here (not only from `index.ts`) so
 * `lily-icon-button` is registered regardless of which module a
 * consumer (or this package's own tests) imports first.
 */

import "@lilydesignsystem/web-components-headless";
import { defaultLocaleLabels, RTL_LANGUAGE_TAGS, RTL_SCRIPT_SUBTAGS } from "./locales.js";

export { defaultLocaleLabels, RTL_LANGUAGE_TAGS, RTL_SCRIPT_SUBTAGS };

/** Namespace for building the default button icon's SVG elements. */
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Default button icon: a bundled SVG (globe outline), not a Unicode
 * character. Reversed 2026-09-16 from the font-dependent-glyph
 * convention (was U+1F310 GLOBE WITH MERIDIANS + U+FE0E, exported as
 * `GLOBE_WITH_MERIDIANS` — removed, not renamed). The old glyph needed
 * VS15 to force text presentation and still risked the colour-emoji
 * font on stacks that ignore the selector; a bundled outline SVG has
 * no such risk and renders identically everywhere, matching the other
 * four picker icons as one monochrome family. Override via
 * `renderButtonContent()`, same as before.
 */

/** Change-event detail dispatched on every applied locale. */
export type LocalePickerChangeDetail = {
    locale: string;
};

/** Mirrors the observed attributes / properties for typing convenience. */
export type LocalePickerProps = {
    label: string;
    locales: string[];
    value?: string;
    defaultValue?: string;
    storageKey?: string;
    detectFromNavigator?: boolean;
    name?: string;
    target?: HTMLElement | null;
    applyDir?: boolean;
    localeLabels?: Record<string, string>;
    class?: string;
};

// ----------------------------------------------------------------
// Pure helpers (exported so consumers can reuse them)
// ----------------------------------------------------------------

/** Convert a locale code to its BCP 47 hyphen form. */
export function bcp47LocaleTag(locale: string): string {
    return locale.replace(/_/g, "-");
}

/** Detect whether a locale is right-to-left. See spec/index.md §5.6. */
export function isRtlLocale(locale: string): boolean {
    if (!locale) return false;
    const parts = locale.split(/[-_]/);
    for (const part of parts) {
        if (RTL_SCRIPT_SUBTAGS.has(part.toLowerCase())) return true;
    }
    const base = parts[0]?.toLowerCase() ?? "";
    return RTL_LANGUAGE_TAGS.has(base);
}

/** Resolve a locale code to its English name via the built-in table. */
export function localeName(locale: string): string {
    return defaultLocaleLabels[locale] ?? locale;
}

/**
 * Self-names the runtime's `Intl.DisplayNames` data gets wrong: for these it answers
 * with a fallback-language name ("Wu Chinese", "Naijíriá Píjin") rather than the one speakers use.
 */
const ENDONYM_OVERRIDES: Record<string, string> = { wuu: "吴语", pcm: "Naijá" };

/**
 * The language's own name for itself — "de" → "Deutsch", "cy" →
 * "Cymraeg" — from `Intl.DisplayNames` asked *in that language*.
 *
 * Endonyms are the right default for a language menu: the user who
 * needs it most is the one lost in a UI that is not in their
 * language, and they recognise "Cymraeg" where "Welsh" means
 * nothing to them. Deterministic (no `navigator` dependency), so
 * the server and the client render the same label. Returns "" when
 * the runtime has no data — some runtimes echo the tag back instead
 * of failing, and an echo is not a name.
 */
export function localeEndonym(locale: string): string {
    try {
        const tag = bcp47LocaleTag(locale);
        const override = ENDONYM_OVERRIDES[tag.split("-")[0].toLowerCase()];
        if (override) return override;
        const dn = new Intl.DisplayNames([tag], { type: "language" });
        const found = dn.of(tag) ?? "";
        return found && found.toLowerCase() !== tag.toLowerCase() ? found : "";
    } catch {
        return "";
    }
}

/** Opportunistic Intl.DisplayNames lookup; never throws. */
function intlDisplayName(locale: string): string {
    try {
        // Where there is no navigator (server rendering), name the language in itself (its endonym), not in English
        // (tasks.md P17-T12: no single-region default).
        const env =
            typeof navigator !== "undefined" && navigator.language
                ? navigator.language
                : bcp47LocaleTag(locale);
        const dn = new Intl.DisplayNames([env], { type: "language" });
        return dn.of(bcp47LocaleTag(locale)) ?? "";
    } catch {
        return "";
    }
}

/** Match a navigator preference against a supported-locales list. */
export function matchNavigatorLanguage(
    navLangs: readonly string[],
    locales: readonly string[],
): string | "" {
    const lc = (s: string) => s.toLowerCase().replace(/_/g, "-");
    const localesLc = locales.map(lc);
    for (const raw of navLangs) {
        const nav = lc(raw);

        // 1. Exact match (treating - and _ as equivalent).
        const exactIndex = localesLc.indexOf(nav);
        if (exactIndex !== -1) return locales[exactIndex];

        // 2. Language-only match.
        const navBase = nav.split("-")[0];
        for (let i = 0; i < locales.length; i++) {
            const base = localesLc[i].split("-")[0];
            if (base === navBase) return locales[i];
        }
    }
    return "";
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextLocalePickerId(): string {
    uid += 1;
    return `locale-picker-${uid}`;
}

// ----------------------------------------------------------------
// Custom-element class
// ----------------------------------------------------------------

export class LocalePicker extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "label",
            "locales",
            "value",
            "default-value",
            "storage-key",
            "detect-from-navigator",
            "name",
            "apply-dir",
            "locale-labels",
            "class",
            "open",
            "disabled",
        ];
    }

    #locales: string[] = [];
    #localeLabels: Record<string, string> = {};
    #target: HTMLElement | null = null;
    #initialised = false;

    // Rendered-DOM references. Null until #render() has run.
    #rootEl: HTMLDivElement | null = null;
    #inputEl: HTMLInputElement | null = null;
    #buttonEl: HTMLButtonElement | null = null;
    #listEl: HTMLUListElement | null = null;
    #optionEls: HTMLLIElement[] = [];

    // Listbox state.
    #open = false;
    /** True while an open comes from outside (the property, the attribute, mounting): state only, focus stays put. */
    #quietOpen = false;
    /** True while mounting open: the initial value is not a change, so nothing is reported. */
    #silentOpen = false;

    /** Called with the new open state whenever it changes; also dispatched as a bubbling `openchange` event. */
    onOpenChange: ((open: boolean) => void) | undefined;
    #activeIndex = -1;

    // Stable ids for the button/listbox aria wiring.
    readonly #baseId = nextLocalePickerId();

    // Tooltip: shown while the pointer is over the button or the tooltip
    // itself (hoverable, WCAG 1.4.13) or while the button has keyboard
    // focus; Escape dismisses it without moving focus; never shown while
    // the popup is open, since the popup then explains the control.
    #tooltipEl: HTMLDivElement | null = null;
    #hoverButton = false;
    #hoverTooltip = false;
    #focusButton = false;
    #tipDismissed = false;

    // Escape anywhere dismisses a visible tooltip (WCAG 1.4.13: dismissable
    // without moving pointer or focus), so a hover-only tooltip (focus
    // elsewhere) still closes. The document listener exists only while
    // the tooltip is visible; it neither prevents default nor stops
    // propagation, and never moves focus.
    #tipDocListening = false;
    readonly #onTipDocKeydown = (event: KeyboardEvent): void => {
        if (event.key === "Escape" && this.#tooltipVisible()) {
            this.#tipDismissed = true;
            this.#syncTooltip();
        }
    };
    #setTipDocListener(on: boolean): void {
        if (on === this.#tipDocListening || typeof document === "undefined") return;
        this.#tipDocListening = on;
        if (on) document.addEventListener("keydown", this.#onTipDocKeydown);
        else document.removeEventListener("keydown", this.#onTipDocKeydown);
    }

    #tooltipVisible(): boolean {
        return (
            !this.#open &&
            !this.#tipDismissed &&
            (this.#hoverButton || this.#hoverTooltip || this.#focusButton)
        );
    }

    /** Write the tooltip's text and `hidden` in place; idempotent. */
    #syncTooltip(): void {
        const el = this.#tooltipEl;
        if (!el) return;
        if (el.textContent !== this.label) el.textContent = this.label;
        const hide = !this.#tooltipVisible();
        this.#setTipDocListener(!hide);
        if (el.hasAttribute("hidden") !== hide) {
            if (hide) el.setAttribute("hidden", "");
            else el.removeAttribute("hidden");
        }
    }

    #resetTooltip(): void {
        this.#setTipDocListener(false);
        this.#hoverButton = false;
        this.#hoverTooltip = false;
        this.#focusButton = false;
        this.#tipDismissed = false;
    }

    /** id of the rendered `<div class="locale-picker-tooltip">`. */
    get tooltipId(): string {
        return `${this.#baseId}-tooltip`;
    }

    // Typeahead buffer: APG listbox behaviour. Reset after a pause.
    #typeahead = "";
    #typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

    #onDocumentClick = (event: MouseEvent): void => {
        if (!this.#open) return;
        // Judge the click by its composedPath() snapshot, not by containment
        // of event.target: opening replaceChildren()s the button content, so
        // the clicked icon span is already DETACHED when this bubbles back to
        // the document — a containment check then closed the picker on the
        // very pointer click that opened it (trusted clicks target the span;
        // synthetic button.click() targets the button, which is why no test
        // saw it).
        if (!event.composedPath().includes(this)) this.closeList(false);
    };

    // ---- Property accessors ----

    get label(): string {
        return this.getAttribute("label") ?? "";
    }
    set label(v: string) {
        this.setAttribute("label", v);
    }

    get locales(): string[] {
        return [...this.#locales];
    }
    set locales(v: string[]) {
        this.#locales = Array.isArray(v) ? v.slice() : [];
        const csv = this.#locales.join(",");
        if (this.getAttribute("locales") !== csv) {
            this.setAttribute("locales", csv);
            return;
        }
        this.#render();
    }

    get value(): string {
        return this.getAttribute("value") ?? "";
    }
    set value(v: string) {
        if (v) this.setAttribute("value", v);
        else this.removeAttribute("value");
    }

    get defaultValue(): string {
        return this.getAttribute("default-value") ?? "";
    }
    set defaultValue(v: string) {
        if (v) this.setAttribute("default-value", v);
        else this.removeAttribute("default-value");
    }

    get storageKey(): string {
        return this.getAttribute("storage-key") ?? "";
    }
    set storageKey(v: string) {
        if (v) this.setAttribute("storage-key", v);
        else this.removeAttribute("storage-key");
    }

    get detectFromNavigator(): boolean {
        const v = this.getAttribute("detect-from-navigator");
        return v !== null && v !== "false";
    }
    set detectFromNavigator(v: boolean) {
        if (v) this.setAttribute("detect-from-navigator", "");
        else this.removeAttribute("detect-from-navigator");
    }

    get name(): string {
        return this.getAttribute("name") ?? "locale";
    }
    set name(v: string) {
        if (v) this.setAttribute("name", v);
        else this.removeAttribute("name");
    }

    get applyDir(): boolean {
        // Absent attribute → true. Present and equal to "false" → false.
        // Any other value (including "") → true.
        const v = this.getAttribute("apply-dir");
        return v !== "false";
    }
    set applyDir(v: boolean) {
        if (v) this.removeAttribute("apply-dir");
        else this.setAttribute("apply-dir", "false");
    }

    get localeLabels(): Record<string, string> {
        return { ...this.#localeLabels };
    }
    set localeLabels(v: Record<string, string>) {
        this.#localeLabels = v && typeof v === "object" ? { ...v } : {};
        const json = JSON.stringify(this.#localeLabels);
        if (this.getAttribute("locale-labels") !== json) {
            this.setAttribute("locale-labels", json);
            return;
        }
        this.#render();
    }

    get target(): HTMLElement | null {
        return this.#target;
    }
    set target(v: HTMLElement | null) {
        this.#target = v ?? null;
    }

    /** Is the popup open? Settable: `true` opens it and `false` closes it, without moving focus. The `open` attribute is the initial state. */
    get open(): boolean {
        return this.#open;
    }
    set open(value: boolean) {
        if (!!value === this.#open) return;
        this.#quietOpen = true;
        try {
            if (value) this.openList();
            else this.closeList(false);
        } finally {
            this.#quietOpen = false;
        }
    }

    /** Disables the button; an open popup closes. Attribute `disabled`. */
    get disabled(): boolean {
        return this.hasAttribute("disabled");
    }
    set disabled(value: boolean) {
        if (value) this.setAttribute("disabled", "");
        else this.removeAttribute("disabled");
    }

    #emitOpenChange(open: boolean): void {
        if (this.#silentOpen) return;
        this.onOpenChange?.(open);
        this.dispatchEvent(
            new CustomEvent<boolean>("openchange", { detail: open, bubbles: true, composed: true }),
        );
    }

    /** The `open` and `disabled` attributes, applied to the rendered button and popup. */
    #syncOpenAttributes(name: string): void {
        if (!this.#buttonEl) return;
        if (name === "disabled") {
            this.#buttonEl.disabled = this.disabled;
            if (this.disabled && this.#open) this.open = false;
            return;
        }
        this.open = this.hasAttribute("open");
    }

    /** After a render: carry `disabled` onto the button and honour an initial `open` attribute (not reported as a change). */
    #applyInitialOpen(): void {
        if (this.#buttonEl) this.#buttonEl.disabled = this.disabled;
        if (!this.hasAttribute("open") || this.disabled || this.#open) return;
        this.#silentOpen = true;
        try {
            this.open = true;
        } finally {
            this.#silentOpen = false;
        }
    }

    /** id of the rendered `<ul role="listbox">`. */
    get listId(): string {
        return `${this.#baseId}-list`;
    }

    /** id of the rendered option at `index`. */
    optionId(index: number): string {
        return `${this.#baseId}-option-${index}`;
    }

    // ---- Public, overridable rendering hook ----

    /**
     * Build the content of the button. The default is a bundled SVG
     * icon (globe outline) wrapped in `aria-hidden="true"` so the
     * accessible name comes from the button's `aria-label` alone.
     *
     * This is the HTML-helper equivalent of the Svelte/React/Vue
     * `children` snippet: it replaces the icon inside the button, and
     * has `this.value`, `this.open`, and `this.labelFor(...)` available.
     * Subclasses may override it. Whatever it returns is placed inside
     * the button; the button's own aria wiring is not the subclass's to
     * change. See `docs/custom-rendering.md`.
     */
    renderButtonContent(): Node {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "locale-picker-icon");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "1.05rem");
        svg.setAttribute("height", "1.05rem");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.6");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");

        const circle = document.createElementNS(SVG_NS, "circle");
        circle.setAttribute("cx", "8");
        circle.setAttribute("cy", "8");
        circle.setAttribute("r", "6");
        svg.appendChild(circle);

        // Graticule after https://commons.wikimedia.org/wiki/File:Globe_icon.svg
        const graticule = document.createElementNS(SVG_NS, "path");
        graticule.setAttribute("stroke-width", "1.1");
        graticule.setAttribute(
            "d",
            "M2 8h12M8 2v12M3.35 4.3a8 8 0 0 0 9.3 0M12.65 11.7a8 8 0 0 0-9.3 0M7.54 2.15a7.7 7.7 0 0 0 0 11.7M8.46 13.85a7.7 7.7 0 0 0 0-11.7",
        );
        svg.appendChild(graticule);

        return svg;
    }

    /** Resolve a locale code to its display label. Public for subclasses. */
    labelFor(locale: string): string {
        if (locale in this.#localeLabels) return this.#localeLabels[locale];
        // Endonym first: a language menu names each language in itself,
        // because the user who needs the menu is the one who cannot read
        // the page's language. The English table and the environment
        // lookup are fallbacks for runtimes without DisplayNames data.
        const endonym = localeEndonym(locale);
        if (endonym) return endonym;
        if (locale in defaultLocaleLabels) return defaultLocaleLabels[locale];
        const intl = intlDisplayName(locale);
        if (intl) return intl;
        return locale;
    }

    /** Resolve a locale code to its BCP 47 tag. Public for subclasses. */
    tagFor(locale: string): string {
        return bcp47LocaleTag(locale);
    }

    /**
     * The `lang` attribute for one option — a claim about the language
     * of the option's TEXT, made only when the text is the endonym we
     * derived ourselves. A consumer label or the English fallback is in
     * whatever language the consumer's UI speaks, and claiming otherwise
     * sends a screen reader's speech engine to the wrong voice: the
     * English word "Arabic" read out by an Arabic synthesizer. Returns
     * "" when no claim can be made. Public for subclasses.
     */
    optionLang(locale: string): string {
        if (locale in this.#localeLabels) return "";
        return localeEndonym(locale) ? bcp47LocaleTag(locale) : "";
    }

    // ---- Lifecycle ----

    connectedCallback(): void {
        const localesAttr = this.getAttribute("locales");
        if (localesAttr !== null && this.#locales.length === 0) {
            this.#locales = parseCsv(localesAttr);
        }
        const labelsAttr = this.getAttribute("locale-labels");
        if (labelsAttr !== null && Object.keys(this.#localeLabels).length === 0) {
            this.#localeLabels = parseJsonObject(labelsAttr);
        }

        if (!this.#initialised) {
            this.#initialised = true;
            this.#resolveInitialValue();
        }
        this.#render();
        document.addEventListener("click", this.#onDocumentClick);
        if (this.value) this.#applyLocale(this.value);
    }

    attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
        if (name === "open" || name === "disabled") {
            this.#syncOpenAttributes(name);
            return;
        }
        switch (name) {
            case "locales":
                this.#locales = value === null ? [] : parseCsv(value);
                this.#render();
                break;
            case "locale-labels":
                this.#localeLabels = value === null ? {} : parseJsonObject(value);
                this.#render();
                break;
            case "value":
                // A value change never rebuilds the DOM: rebuilding while
                // the listbox is open would destroy focus and the active
                // descendant. Only the state-carrying attributes change.
                this.#syncState();
                if (this.isConnected && value) this.#applyLocale(value);
                break;
            case "label":
            case "name":
            case "class":
                this.#render();
                break;
            default:
                break;
        }
    }

    disconnectedCallback(): void {
        this.#resetTooltip();
        document.removeEventListener("click", this.#onDocumentClick);
        clearTimeout(this.#typeaheadTimer);
        // A re-connected element must apply again: the document root it
        // returns to need not be the one it left.
        this.#appliedValue = "";
    }

    // ---- Behaviour ----

    #resolveInitialValue(): void {
        let initial = this.value;

        if (!initial && this.storageKey) {
            try {
                const stored = localStorage.getItem(this.storageKey) ?? "";
                if (this.#locales.includes(stored)) initial = stored;
            } catch {
                /* ignore */
            }
        }

        if (!initial && this.detectFromNavigator && typeof navigator !== "undefined") {
            const navLangs =
                navigator.languages && navigator.languages.length > 0
                    ? Array.from(navigator.languages)
                    : navigator.language
                      ? [navigator.language]
                      : [];
            initial = matchNavigatorLanguage(navLangs, this.#locales);
        }

        if (!initial) {
            initial =
                this.defaultValue || (this.#locales.includes("en") ? "en" : this.#locales[0]) || "";
        }

        this.#keptValue = initial;
        if (initial && initial !== this.value) {
            this.setAttribute("value", initial);
        }
    }

    // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
    // first visit stores nothing until the person chooses.
    #keptValue = "";

    #keepChoice(choice: string): void {
        if (choice === this.#keptValue) return;
        this.#keptValue = choice;
        if (this.storageKey) {
            try {
                localStorage.setItem(this.storageKey, choice);
            } catch {
                /* ignore */
            }
        }
    }

    // The locale the DOM currently carries. Applying is idempotent: a
    // locale already applied is a no-op. `attributeChangedCallback` fires
    // on every `setAttribute("value", …)`, unchanged value included, so
    // without this a consumer whose `localechange` listener mirrors the value
    // back onto the element re-enters apply forever.
    #appliedValue = "";

    #applyLocale(code: string): void {
        if (typeof document === "undefined" || !code) return;
        if (code === this.#appliedValue) return;
        this.#appliedValue = code;
        const root = this.#target ?? document.documentElement;
        root.setAttribute("lang", bcp47LocaleTag(code));
        if (this.applyDir) {
            root.setAttribute("dir", isRtlLocale(code) ? "rtl" : "ltr");
        }
        this.#keepChoice(code);
        this.dispatchEvent(
            new CustomEvent<LocalePickerChangeDetail>("localechange", {
                detail: { locale: code },
                bubbles: true,
                composed: true,
            }),
        );
    }

    // ---- Open / close ----

    /** Open the listbox. `startIndex` overrides the active option. */
    openList(startIndex?: number): void {
        if (this.disabled) return;
        const selected = this.#locales.indexOf(this.value);
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        this.#activeIndex =
            this.#locales.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
        this.#open = true;
        this.#emitOpenChange(true);
        this.#syncState();
        // Focus moves to the listbox; the active option is conveyed via
        // aria-activedescendant, per the APG listbox pattern.
        if (!this.#quietOpen) this.#listEl?.focus({ preventScroll: true });
        this.#scrollActiveIntoView();
    }

    /** Close the listbox. Returns focus to the button unless `refocus` is false. */
    closeList(refocus = true): void {
        if (!this.#open) return;
        this.#open = false;
        this.#emitOpenChange(false);
        this.#activeIndex = -1;
        this.#syncState();
        if (refocus) this.#buttonEl?.focus({ preventScroll: true });
    }

    #choose(index: number): void {
        const code = this.#locales[index];
        if (code) this.value = code;
        this.closeList();
    }

    #scrollActiveIntoView(): void {
        if (this.#activeIndex < 0) return;
        // jsdom has no scrollIntoView; call it only where it exists.
        this.#optionEls[this.#activeIndex]?.scrollIntoView?.({ block: "nearest" });
    }

    #moveActive(delta: number): void {
        if (this.#locales.length === 0) return;
        this.#activeIndex = Math.min(
            Math.max(this.#activeIndex + delta, 0),
            this.#locales.length - 1,
        );
        this.#syncState();
        this.#scrollActiveIntoView();
    }

    #setActive(index: number): void {
        this.#activeIndex = index;
        this.#syncState();
        this.#scrollActiveIntoView();
    }

    #runTypeahead(char: string): void {
        const lower = char.toLowerCase();
        // APG listbox typeahead: a single character moves to the NEXT
        // option starting with it, and repeating that character keeps
        // cycling. Only a buffer of differing characters refines the
        // match, and that buffer stays anchored on the active option.
        const sameCharRun =
            this.#typeahead === "" || [...this.#typeahead].every((c) => c === lower);
        this.#typeahead += lower;
        clearTimeout(this.#typeaheadTimer);
        this.#typeaheadTimer = setTimeout(() => {
            this.#typeahead = "";
        }, 500);
        const query = sameCharRun ? lower : this.#typeahead;
        const anchor = this.#activeIndex < 0 ? 0 : this.#activeIndex;
        const start = sameCharRun ? anchor + 1 : anchor;
        // Search forward, wrapping once — typeahead wraps even though the
        // arrows clamp, or options above the cursor would be untypable.
        for (let n = 0; n < this.#locales.length; n++) {
            const i = (start + n) % this.#locales.length;
            if (this.labelFor(this.#locales[i]).toLowerCase().startsWith(query)) {
                this.#setActive(i);
                return;
            }
        }
    }

    #onButtonKeydown = (event: KeyboardEvent): void => {
        switch (event.key) {
            case "ArrowDown":
            case "Enter":
            case " ":
                event.preventDefault();
                this.openList();
                break;
            case "ArrowUp":
                event.preventDefault();
                this.openList(this.#locales.length - 1);
                break;
        }
    };

    #onListKeydown = (event: KeyboardEvent): void => {
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                this.#moveActive(1);
                break;
            case "ArrowUp":
                event.preventDefault();
                this.#moveActive(-1);
                break;
            case "Home":
                event.preventDefault();
                this.#setActive(0);
                break;
            case "End":
                event.preventDefault();
                this.#setActive(this.#locales.length - 1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                if (this.#activeIndex >= 0) this.#choose(this.#activeIndex);
                break;
            case "Escape":
                event.preventDefault();
                this.closeList();
                break;
            case "PageUp":
                event.preventDefault();
                this.#moveActive(-10);
                break;
            case "PageDown":
                // ±10, clamped: an APG-optional key for long locale lists.
                event.preventDefault();
                this.#moveActive(10);
                break;
            case "Tab":
                // Tab moves on — but focus goes to the button FIRST,
                // without cancelling the key. Hiding the focused list
                // drops focus to <body>, and the browser then computes
                // the default Tab move from the top of the document, so
                // tabbing out of an open picker teleported the user to
                // the page's first tab stop. From the button, the
                // default Tab lands exactly where leaving the picker
                // should. Guard the METHOD: jsdom-shaped environments
                // may lack it.
                this.#buttonEl?.focus?.({ preventScroll: true });
                this.closeList(false);
                break;
            default:
                if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                    this.#runTypeahead(event.key);
                }
        }
    };

    #onRootFocusOut = (event: FocusEvent): void => {
        const next = event.relatedTarget as Node | null;
        if (next && this.#rootEl?.contains(next)) return;
        // Some engines (and jsdom) dispatch focusout with a null
        // relatedTarget before the new focus target is committed, so
        // re-check activeElement on the next microtask before closing.
        queueMicrotask(() => {
            const active = document.activeElement;
            if (active && this.#rootEl?.contains(active)) return;
            this.closeList(false);
        });
    };

    // ---- Rendering ----

    /**
     * Update every state-carrying attribute without rebuilding the DOM:
     * `aria-expanded`, `hidden`, `aria-activedescendant`, per-option
     * `aria-selected` / `data-active`, and the hidden input's value.
     */
    #syncState(): void {
        if (!this.#rootEl) return;
        this.#syncTooltip();
        const value = this.value;

        if (this.#inputEl) this.#inputEl.value = value;

        if (this.#buttonEl) {
            this.#buttonEl.setAttribute("aria-expanded", String(this.#open));
            // Rebuild the button content so an overridden
            // renderButtonContent() that reads `value` or `open` stays
            // current. This is what makes the hook behave like the
            // reactive `children` snippet in the other frameworks.
            this.#buttonEl.replaceChildren(this.renderButtonContent());
        }

        if (this.#listEl) {
            if (this.#open) this.#listEl.removeAttribute("hidden");
            else this.#listEl.setAttribute("hidden", "");

            if (this.#open && this.#activeIndex >= 0) {
                this.#listEl.setAttribute(
                    "aria-activedescendant",
                    this.optionId(this.#activeIndex),
                );
            } else {
                this.#listEl.removeAttribute("aria-activedescendant");
            }
        }

        this.#optionEls.forEach((option, i) => {
            option.setAttribute("aria-selected", String(this.#locales[i] === value));
            if (i === this.#activeIndex) option.setAttribute("data-active", "");
            else option.removeAttribute("data-active");
        });
    }

    #render(): void {
        if (!this.isConnected) return;

        // A structural rebuild cannot preserve focus inside the listbox,
        // so it closes first.
        this.#open = false;
        this.#activeIndex = -1;

        const extraClass = this.getAttribute("class") ?? "";
        const root = document.createElement("div");
        root.className = `locale-picker ${extraClass}`.trim();
        root.addEventListener("focusout", this.#onRootFocusOut);

        // The hidden input preserves form participation and the `name`.
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = this.name;
        input.value = this.value;
        root.appendChild(input);

        // Composes @lilydesignsystem/web-components-headless's
        // <lily-icon-button> for the trigger rather than hand-rolling a
        // <button>. base-class replaces its default "icon-button" class
        // outright; aria-haspopup/expanded/controls are copied onto the
        // real inner <button> via that component's passThroughAttributes.
        // Event listeners aren't copied by it, so click/keydown go on the
        // host — both bubble up from the real button.
        const iconButtonHost = document.createElement("lily-icon-button");
        iconButtonHost.setAttribute("base-class", "locale-picker-button");
        iconButtonHost.setAttribute("label", this.label);
        iconButtonHost.setAttribute("aria-haspopup", "listbox");
        iconButtonHost.setAttribute("aria-expanded", "false");
        iconButtonHost.setAttribute("aria-controls", this.listId);
        iconButtonHost.appendChild(this.renderButtonContent());
        iconButtonHost.addEventListener("click", () => {
            if (this.#open) this.closeList();
            else this.openList();
        });
        iconButtonHost.addEventListener("keydown", this.#onButtonKeydown);
        root.appendChild(iconButtonHost);

        // Tooltip: a purely visual sibling right after the trigger button. The
        // same text is already the button's aria-label, so it is deliberately not
        // wired with aria-describedby (that would announce the name twice).
        this.#resetTooltip();
        const tooltip = document.createElement("div");
        tooltip.className = "locale-picker-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.id = this.tooltipId;
        tooltip.setAttribute("hidden", "");
        tooltip.textContent = this.label;
        tooltip.addEventListener("mouseenter", () => {
            this.#hoverTooltip = true;
            this.#syncTooltip();
        });
        tooltip.addEventListener("mouseleave", () => {
            this.#hoverTooltip = false;
            this.#syncTooltip();
        });
        this.#tooltipEl = tooltip;
        // Pointer and focus listeners go on the <lily-icon-button> host: mouseenter
        // does not bubble but fires on the host itself; focusin/focusout bubble
        // up from the real inner <button>.
        iconButtonHost.addEventListener("mouseenter", () => {
            this.#hoverButton = true;
            this.#tipDismissed = false;
            this.#syncTooltip();
        });
        iconButtonHost.addEventListener("mouseleave", () => {
            this.#hoverButton = false;
            this.#syncTooltip();
        });
        iconButtonHost.addEventListener("click", () => {
            this.#hoverButton = false;
            this.#syncTooltip();
        });
        iconButtonHost.addEventListener("focusin", () => {
            // Keyboard focus only: a mouse click also focuses the button in
            // Chromium, and the tooltip should not stick after a click.
            try {
                this.#focusButton = this.#buttonEl?.matches(":focus-visible") ?? false;
            } catch {
                this.#focusButton = true; // engine without :focus-visible
            }
            this.#syncTooltip();
        });
        iconButtonHost.addEventListener("focusout", () => {
            this.#focusButton = false;
            this.#tipDismissed = false;
            this.#syncTooltip();
        });
        iconButtonHost.addEventListener("keydown", (event: Event) => {
            if ((event as KeyboardEvent).key === "Escape" && this.#tooltipVisible()) {
                this.#tipDismissed = true;
                this.#syncTooltip();
            }
        });
        root.appendChild(tooltip);

        const list = document.createElement("ul");
        list.className = "locale-picker-list";
        list.id = this.listId;
        list.setAttribute("role", "listbox");
        list.setAttribute("aria-label", this.label);
        list.setAttribute("tabindex", "-1");
        list.setAttribute("hidden", "");
        list.addEventListener("keydown", this.#onListKeydown);

        const optionEls: HTMLLIElement[] = [];
        this.#locales.forEach((locale, i) => {
            const option = document.createElement("li");
            option.className = "locale-picker-option";
            option.id = this.optionId(i);
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", String(locale === this.value));
            // `lang` is set only when the label is the endonym we derived
            // (WCAG 3.1.2 Language of Parts) — see `optionLang`. The
            // button and the list carry no `lang`: they are not
            // locale-specific.
            const lang = this.optionLang(locale);
            if (lang) option.setAttribute("lang", lang);
            option.textContent = this.labelFor(locale);
            option.addEventListener("click", () => this.#choose(i));
            list.appendChild(option);
            optionEls.push(option);
        });
        root.appendChild(list);

        this.#rootEl = root;
        this.#inputEl = input;
        this.#listEl = list;
        this.#optionEls = optionEls;

        this.replaceChildren(root);
        // <lily-icon-button> only builds its real inner <button> once
        // connected to a live document, which just happened synchronously
        // above.
        this.#buttonEl = iconButtonHost.querySelector("button");
        this.#applyInitialOpen();
    }
}

// ---- Module-local helpers ----

function parseCsv(s: string): string[] {
    return s
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
}

function parseJsonObject(s: string): Record<string, string> {
    try {
        const v = JSON.parse(s);
        if (v && typeof v === "object" && !Array.isArray(v)) {
            return v as Record<string, string>;
        }
    } catch {
        /* ignore */
    }
    return {};
}
