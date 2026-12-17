/**
 * `<lily-picker-bar>` — Lily Design System Web Components helper.
 *
 * See `./spec/index.md` for the canonical contract. This file implements
 * the custom-element class but does NOT register it. The `index.ts`
 * barrel registers it on import.
 *
 * A thin composition wrapper: it renders `<lily-search-picker>`,
 * `<lily-theme-picker>`, `<lily-locale-picker>`,
 * `<lily-text-size-picker>`, and `<lily-share-picker>` — search first,
 * each depended on as a real npm package, not
 * vendored — in that fixed order, with two catalog-specific defaults
 * pre-wired (§5.1, §5.2 of the spec). It owns no interaction of its
 * own: no listbox, no keyboard handling, no applied/persisted state.
 */

// Side-effect imports: each registers its custom element tag on load.
// These must stay bare `import "…"` statements — importing the class
// binding ONLY to use it in a type position (`as ThemePicker`) is a
// type-only usage, and esbuild's TS transform silently elides an
// import whose binding is never used as a runtime value, dropping the
// registration side effect with it. A bare side-effect import can
// never be elided.
import "@lilydesignsystem/web-components-link-picker";
import "@lilydesignsystem/web-components-search-picker";
import "@lilydesignsystem/web-components-theme-picker";
import "@lilydesignsystem/web-components-locale-picker";
import "@lilydesignsystem/web-components-text-size-picker";
import "@lilydesignsystem/web-components-time-zone-picker";
import "@lilydesignsystem/web-components-share-picker";

import type {
    LinkPicker,
    LinkPickerProps,
    LinkItem,
} from "@lilydesignsystem/web-components-link-picker";
import type {
    SearchPicker,
    SearchPickerProps,
} from "@lilydesignsystem/web-components-search-picker";
import type { ThemePicker, ThemePickerProps } from "@lilydesignsystem/web-components-theme-picker";
import type {
    LocalePicker,
    LocalePickerProps,
} from "@lilydesignsystem/web-components-locale-picker";
import type {
    TimeZonePicker,
    TimeZonePickerProps,
} from "@lilydesignsystem/web-components-time-zone-picker";
import type {
    TextSizePicker,
    TextSizePickerProps,
} from "@lilydesignsystem/web-components-text-size-picker";
import type {
    SharePicker,
    SharePickerProps,
    ShareTarget,
} from "@lilydesignsystem/web-components-share-picker";

/**
 * All 74 Lily reference theme slugs (see `themes/` at the repo root), in one list sorted alphabetically by the name shown
 * (`DEFAULT_THEME_LABELS`, else the title-cased slug), so "IBM Carbon" sorts under I and "NHS England (patients)" under N.
 * Generic and company or public-sector themes are not grouped apart (spec/theme-picker, "Order of themes"). The theme picker
 * sorts its options the same way whatever order it is given.
 */
export const DEFAULT_THEMES: string[] = [
    "abyss",
    "acid",
    "adobe-spectrum",
    "ant-design",
    "aqua",
    "argentina-poncho",
    "atlassian",
    "australia-agriculture-design-system",
    "australia-health-design-system",
    "australia-new-south-wales-design-system",
    "australia-queensland-government-design-system",
    "autumn",
    "black",
    "brazil-padrao-digital-de-governo",
    "bumblebee",
    "business",
    "canada-government-of-canada-design-system",
    "cappuccino",
    "caramellatte",
    "cmyk",
    "coffee",
    "corporate",
    "cupcake",
    "cyberpunk",
    "dark",
    "dark-high-contrast",
    "dim",
    "dracula",
    "emerald",
    "european-union-europa-component-library",
    "excel",
    "fantasy",
    "fluent",
    "forest",
    "garden",
    "github-primer",
    "united-kingdom-government-digital-service",
    "halloween",
    "ibm-carbon",
    "italy-designers-italia",
    "japan-digital-agency-design-system",
    "lemonade",
    "light",
    "light-high-contrast",
    "linear",
    "lofi",
    "luxury",
    "mozilla-protocol",
    "united-kingdom-national-health-service-england-for-patients",
    "united-kingdom-national-health-service-england-for-practitioners",
    "united-kingdom-national-health-service-scotland-for-patients",
    "united-kingdom-national-health-service-scotland-for-practitioners",
    "united-kingdom-national-health-service-wales-for-patients",
    "united-kingdom-national-health-service-wales-for-practitioners",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "night",
    "nord",
    "notion",
    "pastel",
    "retro",
    "salesforce",
    "sap-fiori",
    "silk",
    "singapore-government-design-system",
    "sunset",
    "synthwave",
    "united-states-web-design-system",
    "united-arab-emirates-aegov-design-system",
    "united-nations",
    "valentine",
    "vercel",
    "winter",
    "wireframe",
];

/**
 * Labels for the default themes whose title-cased slug reads wrongly: an
 * abbreviation ("IBM Carbon", not "Ibm Carbon"), an accent or a small word,
 * or a public body's own short name ("NHS England (patients)"). They are
 * proper names, not prose to translate. A consumer's own theme labels win
 * over each one.
 */
export const DEFAULT_THEME_LABELS: Record<string, string> = {
    cmyk: "CMYK",
    "brazil-padrao-digital-de-governo": "Brazil Padrão Digital de Governo",
    "canada-government-of-canada-design-system": "Canada Government of Canada Design System",
    "github-primer": "GitHub Primer",
    "dark-high-contrast": "Dark High-Contrast",
    "ibm-carbon": "IBM Carbon",
    "united-arab-emirates-aegov-design-system": "United Arab Emirates AEGOV Design System",
    "light-high-contrast": "Light High-Contrast",
    "sap-fiori": "SAP Fiori",
    "united-kingdom-government-digital-service": "GOV.UK Design System",
    "united-kingdom-national-health-service-england-for-patients": "NHS England (patients)",
    "united-kingdom-national-health-service-england-for-practitioners":
        "NHS England (practitioners)",
    "united-kingdom-national-health-service-scotland-for-patients": "NHS Scotland (patients)",
    "united-kingdom-national-health-service-scotland-for-practitioners":
        "NHS Scotland (practitioners)",
    "united-kingdom-national-health-service-wales-for-patients": "NHS Wales (patients)",
    "united-kingdom-national-health-service-wales-for-practitioners": "NHS Wales (practitioners)",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark": "NHS Wales DHCW Dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system": "NHS Wales DHCW Light",
    "united-states-web-design-system": "U.S. Web Design System",
};

/**
 * The seven-step text-size scale. Each slug title-cases to exactly the
 * requested label ("largest" → "Largest", …) via `<lily-text-size-picker>`'s
 * own default `labelFor`, so no `size-labels` override is needed either.
 */
export const DEFAULT_SIZES: string[] = [
    "largest",
    "larger",
    "large",
    "normal",
    "small",
    "smaller",
    "smallest",
];

/** Accessible names for the four pickers. Required — no English default. */
export type PickerBarLabels = {
    /**
     * Accessible name for the link picker's button and list. Needed only when `links` is
     * supplied; the link picker renders only when both are present.
     */
    link?: string;
    /**
     * Accessible name for the search picker's button and search landmark. Optional: omitted or empty, the bar has no search
     * picker (a client-side app whose search would navigate away from its state can leave it out). When given, `searchInput`
     * and `searchSubmit` are needed too.
     */
    search?: string;
    /** Accessible name for the search picker's text field. */
    searchInput?: string;
    /** Accessible name for the search picker's ⏎ submit button. */
    searchSubmit?: string;
    /** Accessible name for the theme picker's button and listbox. */
    theme: string;
    /** Accessible name for the locale picker's button and listbox. */
    locale: string;
    /** Accessible name for the text-size picker's button and listbox. */
    textSize: string;
    /**
     * Accessible name for the time-zone picker's button and listbox. Needed only when
     * `timeZoneProps.locale` is supplied; the time-zone picker renders only when both are present.
     */
    timeZone?: string;
    /** Accessible name for the share picker's button and list. */
    share: string;
};

/**
 * Matches `DateTimePicker`'s own `DEFAULT_LABELS`: empty strings, never
 * English text, so an omitted `labels` renders unnamed controls rather
 * than a name this catalog invented.
 */
const DEFAULT_LABELS: PickerBarLabels = {
    search: "",
    searchInput: "",
    searchSubmit: "",
    theme: "",
    locale: "",
    textSize: "",
    share: "",
};

/** Mirrors the observed attributes / properties for typing convenience. */
export type PickerBarProps = {
    /** Property-only — see `spec/index.md` §4.3. Required, no default. */
    labels: PickerBarLabels;
    /** Property-only extra `<lily-search-picker>` config (`action`, `navigate`, `placeholder`, `onSearch`, …), applied after the bar's own. */
    searchProps?: Partial<Omit<SearchPickerProps, "label" | "inputLabel" | "submitLabel">>;
    /** Page links for the link picker, which renders FIRST (leftmost). Omitted or empty: no link picker. */
    links?: LinkItem[];
    /** Property-only extra `<lily-link-picker>` config (`onNavigate`, …), applied after this bar's own. */
    linkProps?: Partial<Omit<LinkPickerProps, "label" | "links">>;
    themesUrl: string;
    themes?: string[];
    /** Property-only extra `<lily-theme-picker>` config, applied after the bar's own. */
    themeProps?: Partial<Omit<ThemePickerProps, "themesUrl" | "themes" | "label">>;
    locales: string[];
    /** Property-only extra `<lily-locale-picker>` config, applied after the bar's own. */
    localeProps?: Partial<Omit<LocalePickerProps, "locales" | "label">>;
    sizes?: string[];
    /** Property-only extra `<lily-time-zone-picker>` config; `locale` (names and sorts the zones) is required for it to render, after the locale picker. */
    timeZoneProps?: Partial<Omit<TimeZonePickerProps, "label">>;
    /** Property-only extra `<lily-text-size-picker>` config, applied after the bar's own. */
    textSizeProps?: Partial<Omit<TextSizePickerProps, "sizes" | "label">>;
    /** Property-only — `ShareTarget.href` is a function. */
    shareTargets?: ShareTarget[];
    /** Property-only extra `<lily-share-picker>` config, applied after the bar's own. */
    shareProps?: Partial<Omit<SharePickerProps, "targets" | "label">>;
    class?: string;
};

function parseCsv(s: string): string[] {
    return s
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
}

/** Custom-element class implementing `<lily-picker-bar>`. */
export class PickerBar extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["themes-url", "themes", "locales", "sizes", "class"];
    }

    #themes: string[] = [...DEFAULT_THEMES];
    #locales: string[] = [];
    #sizes: string[] = [...DEFAULT_SIZES];
    #labels: PickerBarLabels = { ...DEFAULT_LABELS };
    #shareTargets: ShareTarget[] = [];
    #links: LinkItem[] = [];
    #linkProps: Partial<LinkPickerProps> = {};
    #searchProps: Partial<SearchPickerProps> = {};
    #themeProps: Partial<ThemePickerProps> = {};
    #localeProps: Partial<LocalePickerProps> = {};
    #textSizeProps: Partial<TextSizePickerProps> = {};
    #timeZoneProps: Partial<TimeZonePickerProps> = {};
    #shareProps: Partial<SharePickerProps> = {};

    #built = false;
    #rootEl: HTMLDivElement | null = null;
    #linkEl: LinkPicker | null = null;
    #searchEl: SearchPicker | null = null;
    #themeEl: ThemePicker | null = null;
    #localeEl: LocalePicker | null = null;
    #textSizeEl: TextSizePicker | null = null;
    #timeZoneEl: TimeZonePicker | null = null;
    #shareEl: SharePicker | null = null;

    // ---- Property accessors ----

    get themesUrl(): string {
        return this.getAttribute("themes-url") ?? "";
    }
    set themesUrl(v: string) {
        this.setAttribute("themes-url", v);
    }

    get themes(): string[] {
        return [...this.#themes];
    }
    set themes(v: string[]) {
        this.#themes = Array.isArray(v) && v.length > 0 ? v.slice() : [...DEFAULT_THEMES];
        const csv = this.#themes.join(",");
        if (this.getAttribute("themes") !== csv) {
            this.setAttribute("themes", csv);
            return; // attributeChangedCallback applies it
        }
        if (this.#themeEl) this.#themeEl.themes = this.#themes;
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
        if (this.#localeEl) this.#localeEl.locales = this.#locales;
    }

    get sizes(): string[] {
        return [...this.#sizes];
    }
    set sizes(v: string[]) {
        this.#sizes = Array.isArray(v) && v.length > 0 ? v.slice() : [...DEFAULT_SIZES];
        const csv = this.#sizes.join(",");
        if (this.getAttribute("sizes") !== csv) {
            this.setAttribute("sizes", csv);
            return;
        }
        if (this.#textSizeEl) this.#textSizeEl.sizes = this.#sizes;
    }

    /** Property-only. No English default — see `spec/index.md` §4.3. */
    get labels(): PickerBarLabels {
        return { ...this.#labels };
    }
    set labels(v: PickerBarLabels) {
        this.#labels = v ?? { ...DEFAULT_LABELS };
        this.#syncLink();
        this.#syncTimeZone();
        if (this.#searchEl) {
            this.#searchEl.label = this.#labels.search ?? "";
            this.#searchEl.inputLabel = this.#labels.searchInput ?? "";
            this.#searchEl.submitLabel = this.#labels.searchSubmit ?? "";
        }
        if (this.#themeEl) this.#themeEl.label = this.#labels.theme;
        if (this.#localeEl) this.#localeEl.label = this.#labels.locale;
        if (this.#textSizeEl) this.#textSizeEl.label = this.#labels.textSize;
        if (this.#shareEl) this.#shareEl.label = this.#labels.share;
    }

    /** Property-only — `ShareTarget.href` is a function. */
    get shareTargets(): ShareTarget[] {
        return [...this.#shareTargets];
    }
    set shareTargets(v: ShareTarget[]) {
        this.#shareTargets = Array.isArray(v) ? v.slice() : [];
        if (this.#shareEl) this.#shareEl.targets = this.#shareTargets;
    }

    /** Page links for the link picker (leftmost). Property-only. */
    get links(): LinkItem[] {
        return [...this.#links];
    }
    set links(v: LinkItem[]) {
        this.#links = Array.isArray(v) ? v.slice() : [];
        this.#syncLink();
    }

    get linkProps(): Partial<LinkPickerProps> {
        return { ...this.#linkProps };
    }
    set linkProps(v: Partial<LinkPickerProps>) {
        this.#linkProps = v ?? {};
        if (this.#linkEl) Object.assign(this.#linkEl, this.#linkProps);
    }

    /** The rendered `<lily-link-picker>` instance (null when no links). */
    get linkPicker(): LinkPicker | null {
        return this.#linkEl;
    }

    /**
     * Create, update or remove the link picker so it is the root's first child exactly when
     * `links` is non-empty and `labels.link` is set. The picker is optional, so unlike the
     * other five it can appear and disappear after the bar is rendered.
     */
    #syncLink(): void {
        if (!this.#rootEl) return;
        const wanted = this.#links.length > 0 && !!this.#labels.link;
        if (!wanted) {
            this.#linkEl?.remove();
            this.#linkEl = null;
            return;
        }
        if (!this.#linkEl) {
            this.#linkEl = document.createElement("lily-link-picker") as LinkPicker;
            this.#rootEl.insertBefore(this.#linkEl, this.#rootEl.firstChild);
        }
        this.#linkEl.label = this.#labels.link as string;
        this.#linkEl.links = this.#links;
        Object.assign(this.#linkEl, this.#linkProps);
    }

    get searchProps(): Partial<SearchPickerProps> {
        return { ...this.#searchProps };
    }
    set searchProps(v: Partial<SearchPickerProps>) {
        this.#searchProps = v ?? {};
        if (this.#searchEl) Object.assign(this.#searchEl, this.#searchProps);
    }

    get themeProps(): Partial<ThemePickerProps> {
        return { ...this.#themeProps };
    }
    set themeProps(v: Partial<ThemePickerProps>) {
        this.#themeProps = v ?? {};
        if (this.#themeEl) Object.assign(this.#themeEl, this.#themeProps);
    }

    get localeProps(): Partial<LocalePickerProps> {
        return { ...this.#localeProps };
    }
    set localeProps(v: Partial<LocalePickerProps>) {
        this.#localeProps = v ?? {};
        if (this.#localeEl) Object.assign(this.#localeEl, this.#localeProps);
    }

    get timeZoneProps(): Partial<TimeZonePickerProps> {
        return { ...this.#timeZoneProps };
    }
    set timeZoneProps(v: Partial<TimeZonePickerProps>) {
        this.#timeZoneProps = v ?? {};
        this.#syncTimeZone();
    }

    /** The time-zone picker exists only with `labels.timeZone` and `timeZoneProps.locale`; it sits just after the locale picker. */
    #syncTimeZone(): void {
        if (!this.#rootEl) return;
        const wanted = !!this.#labels.timeZone && !!this.#timeZoneProps.locale;
        if (!wanted) {
            this.#timeZoneEl?.remove();
            this.#timeZoneEl = null;
            return;
        }
        // The picker renders (and throws) without a locale, so give it one before the label and before it is connected.
        const el =
            this.#timeZoneEl ?? (document.createElement("lily-time-zone-picker") as TimeZonePicker);
        el.locale = this.#timeZoneProps.locale as string;
        Object.assign(el, this.#timeZoneProps);
        el.label = this.#labels.timeZone as string;
        if (!this.#timeZoneEl) {
            this.#timeZoneEl = el;
            this.#rootEl.insertBefore(el, this.#textSizeEl);
        }
    }

    get textSizeProps(): Partial<TextSizePickerProps> {
        return { ...this.#textSizeProps };
    }
    set textSizeProps(v: Partial<TextSizePickerProps>) {
        this.#textSizeProps = v ?? {};
        if (this.#textSizeEl) Object.assign(this.#textSizeEl, this.#textSizeProps);
    }

    get shareProps(): Partial<SharePickerProps> {
        return { ...this.#shareProps };
    }
    set shareProps(v: Partial<SharePickerProps>) {
        this.#shareProps = v ?? {};
        if (this.#shareEl) Object.assign(this.#shareEl, this.#shareProps);
    }

    // ---- Lifecycle ----

    connectedCallback(): void {
        // Pick up initial CSV attributes set via HTML before JS evaluated,
        // mirroring `<lily-theme-picker>`'s own pattern.
        const themesAttr = this.getAttribute("themes");
        if (themesAttr !== null) this.#themes = parseCsv(themesAttr);
        const localesAttr = this.getAttribute("locales");
        if (localesAttr !== null) this.#locales = parseCsv(localesAttr);
        const sizesAttr = this.getAttribute("sizes");
        if (sizesAttr !== null) this.#sizes = parseCsv(sizesAttr);

        this.#build();
    }

    attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
        switch (name) {
            case "themes-url":
                if (this.#themeEl) this.#themeEl.themesUrl = this.themesUrl;
                break;
            case "themes":
                this.#themes = value === null ? [...DEFAULT_THEMES] : parseCsv(value);
                if (this.#themeEl) this.#themeEl.themes = this.#themes;
                break;
            case "locales":
                this.#locales = value === null ? [] : parseCsv(value);
                if (this.#localeEl) this.#localeEl.locales = this.#locales;
                break;
            case "sizes":
                this.#sizes = value === null ? [...DEFAULT_SIZES] : parseCsv(value);
                if (this.#textSizeEl) this.#textSizeEl.sizes = this.#sizes;
                break;
            case "class":
                if (this.#rootEl) {
                    this.#rootEl.className = `picker-bar ${value ?? ""}`.trim();
                }
                break;
            default:
                break;
        }
    }

    // ---- Rendering (built once; later changes update the existing children in place) ----

    #build(): void {
        if (this.#built) return;
        this.#built = true;

        const extraClass = this.getAttribute("class") ?? "";
        const root = document.createElement("div");
        root.className = `picker-bar ${extraClass}`.trim();

        // Connect `root` to the document FIRST, then append each picker
        // into it — not the other way round. Appending children to a
        // still-detached `root` and connecting the whole subtree in one
        // move relies on the engine walking the inserted subtree to fire
        // every descendant's connectedCallback recursively; jsdom does not
        // do this reliably. Appending each child only after its parent
        // chain is already connected guarantees its connectedCallback
        // fires immediately, in every environment.
        this.replaceChildren(root);

        // Search comes first in the row (maintainer-directed, 2026-10-02).
        // Only when the app names it: a client-side app can leave search out (tasks.md P28-T7).
        let searchEl: SearchPicker | null = null;
        if (this.#labels.search) {
            searchEl = document.createElement("lily-search-picker") as SearchPicker;
            searchEl.label = this.#labels.search;
            searchEl.inputLabel = this.#labels.searchInput ?? "";
            searchEl.submitLabel = this.#labels.searchSubmit ?? "";
            Object.assign(searchEl, this.#searchProps);
            root.appendChild(searchEl);
        }

        const themeEl = document.createElement("lily-theme-picker") as ThemePicker;
        themeEl.label = this.#labels.theme;
        themeEl.themesUrl = this.themesUrl;
        themeEl.themes = this.#themes;
        Object.assign(themeEl, this.#themeProps);
        themeEl.themeLabels = { ...DEFAULT_THEME_LABELS, ...(this.#themeProps.themeLabels ?? {}) };
        root.appendChild(themeEl);

        const localeEl = document.createElement("lily-locale-picker") as LocalePicker;
        localeEl.label = this.#labels.locale;
        localeEl.locales = this.#locales;
        Object.assign(localeEl, this.#localeProps);
        root.appendChild(localeEl);

        const textSizeEl = document.createElement("lily-text-size-picker") as TextSizePicker;
        textSizeEl.label = this.#labels.textSize;
        textSizeEl.sizes = this.#sizes;
        // text-size-picker's own initial-value fallback ("medium" if
        // present, else sizes[0]) does not fit this seven-slug scale — see
        // spec/index.md §5.2.
        textSizeEl.defaultValue = "normal";
        Object.assign(textSizeEl, this.#textSizeProps);
        root.appendChild(textSizeEl);

        const shareEl = document.createElement("lily-share-picker") as SharePicker;
        shareEl.label = this.#labels.share;
        shareEl.targets = this.#shareTargets;
        Object.assign(shareEl, this.#shareProps);
        root.appendChild(shareEl);

        this.#rootEl = root;
        this.#searchEl = searchEl;
        this.#themeEl = themeEl;
        this.#localeEl = localeEl;
        this.#textSizeEl = textSizeEl;
        this.#shareEl = shareEl;
        this.#linkEl = null;
        this.#timeZoneEl = null;
        this.#syncLink();
        this.#syncTimeZone();
    }
}
