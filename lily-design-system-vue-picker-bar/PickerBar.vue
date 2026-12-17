<script lang="ts">
import ThemePicker from "@lilydesignsystem/vue-theme-picker";
import LocalePicker from "@lilydesignsystem/vue-locale-picker";
import TextSizePicker from "@lilydesignsystem/vue-text-size-picker";
import SharePicker from "@lilydesignsystem/vue-share-picker";
import TimeZonePicker from "@lilydesignsystem/vue-time-zone-picker";
import type { Props as TimeZonePickerProps } from "@lilydesignsystem/vue-time-zone-picker";
import LinkPicker from "@lilydesignsystem/vue-link-picker";
import SearchPicker from "@lilydesignsystem/vue-search-picker";
import type { Props as ThemePickerProps } from "@lilydesignsystem/vue-theme-picker";
import type { Props as LocalePickerProps } from "@lilydesignsystem/vue-locale-picker";
import type { Props as TextSizePickerProps } from "@lilydesignsystem/vue-text-size-picker";
import type { Props as SharePickerProps, ShareTarget } from "@lilydesignsystem/vue-share-picker";
import type { Props as SearchPickerProps } from "@lilydesignsystem/vue-search-picker";
import type { Props as LinkPickerProps, LinkItem } from "@lilydesignsystem/vue-link-picker";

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
 * requested label ("largest" → "Largest", …) via `text-size-picker`'s
 * own default `labelFor`, so no `sizeLabels` override is needed either.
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

/** Accessible names for the pickers. Required — no English default (`link` only when `links` is given). */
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

/** Public props for PickerBar. See `spec/index.md` §4 for the contract. */
export type Props = {
    /** Accessible names for each picker. */
    labels: PickerBarLabels;

    /** Page links for the link picker (a home icon), which renders FIRST — leftmost. Omitted or empty: no link picker. */
    links?: LinkItem[];
    /** Extra LinkPicker props (e.g. `navigate`), bound after this bar's own. */
    linkProps?: Partial<Omit<LinkPickerProps, "label" | "links" | "class">>;

    /** Extra SearchPicker props (e.g. `action`, `navigate`, `placeholder`), bound after this bar's own. */
    searchProps?: Partial<
        Omit<SearchPickerProps, "label" | "inputLabel" | "submitLabel" | "class">
    >;

    /** Base URL of the themes directory, forwarded to ThemePicker. */
    themesUrl: string;
    /** Available theme slugs. Defaults to {@link DEFAULT_THEMES}. */
    themes?: string[];
    /** Extra ThemePicker props, bound after this bar's own (v-bind="themeProps"). */
    themeProps?: Partial<Omit<ThemePickerProps, "label" | "themesUrl" | "themes" | "class">>;

    /** Available locale codes. No catalog default exists — supply the set you support. */
    locales: string[];
    /** Extra LocalePicker props, bound after this bar's own. */
    localeProps?: Partial<Omit<LocalePickerProps, "label" | "locales" | "class">>;

    /**
     * Extra TimeZonePicker props, bound after this bar's own. `locale` (the language that names and sorts
     * the zones) is required for the time-zone picker to render, which sits after the locale picker.
     */
    timeZoneProps?: Partial<Omit<TimeZonePickerProps, "label" | "class">>;

    /** Available size slugs. Defaults to {@link DEFAULT_SIZES}. */
    sizes?: string[];
    /** Extra TextSizePicker props, bound after this bar's own. */
    textSizeProps?: Partial<Omit<TextSizePickerProps, "label" | "sizes" | "class">>;

    /** Destinations offered by the share picker. Empty is valid if `shareProps.copyLabel` is set. */
    shareTargets?: ShareTarget[];
    /** Extra SharePicker props, bound after this bar's own. */
    shareProps?: Partial<Omit<SharePickerProps, "label" | "targets" | "class">>;

    /** Extra CSS class on the root element. */
    class?: string;
};
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<Props>(), {
    links: () => [],
    linkProps: () => ({}),
    searchProps: () => ({}),
    themes: () => DEFAULT_THEMES,
    themeProps: () => ({}),
    localeProps: () => ({}),
    timeZoneProps: () => ({}),
    sizes: () => DEFAULT_SIZES,
    textSizeProps: () => ({}),
    shareTargets: () => [],
    shareProps: () => ({}),
    class: "",
});

// Vue separates props from events by design, so — unlike the Svelte
// canonical's `onChange` prop inside each `*Props` bag — the Vue port
// re-emits each wrapped picker's own event under a bar-scoped name,
// fully typed, rather than accepting an untyped `onChange` key inside
// `themeProps` et al.
const emit = defineEmits<{
    (event: "link-navigate", id: string, href: string): void;
    (event: "search", query: string, href: string): void;
    (event: "theme-change", value: string): void;
    (event: "locale-change", value: string): void;
    (event: "text-size-change", value: string): void;
    (event: "share", targetId: string, url: string): void;
    (event: "copy", url: string): void;
    (event: "native-share", url: string): void;
}>();
</script>

<template>
    <div :class="`picker-bar ${props.class}`.trim()">
        <LinkPicker
            v-if="links.length > 0 && labels.link"
            :label="labels.link"
            :links="links"
            v-bind="linkProps"
            @navigate="(id: string, href: string) => emit('link-navigate', id, href)"
        />
        <SearchPicker
            v-if="labels.search"
            :label="labels.search"
            :inputLabel="labels.searchInput ?? ''"
            :submitLabel="labels.searchSubmit ?? ''"
            v-bind="searchProps"
            @search="(query: string, href: string) => emit('search', query, href)"
        />
        <ThemePicker
            :label="labels.theme"
            :themesUrl="themesUrl"
            :themes="themes"
            v-bind="themeProps"
            :themeLabels="{ ...DEFAULT_THEME_LABELS, ...(themeProps?.themeLabels ?? {}) }"
            @change="(value: string) => emit('theme-change', value)"
        />
        <LocalePicker
            :label="labels.locale"
            :locales="locales"
            v-bind="localeProps"
            @change="(value: string) => emit('locale-change', value)"
        />
        <TimeZonePicker
            v-if="labels.timeZone && timeZoneProps.locale"
            v-bind="timeZoneProps"
            :locale="timeZoneProps.locale"
            :label="labels.timeZone"
        />
        <TextSizePicker
            :label="labels.textSize"
            :sizes="sizes"
            defaultValue="normal"
            v-bind="textSizeProps"
            @change="(value: string) => emit('text-size-change', value)"
        />
        <SharePicker
            :label="labels.share"
            :targets="shareTargets"
            v-bind="shareProps"
            @share="(targetId: string, url: string) => emit('share', targetId, url)"
            @copy="(url: string) => emit('copy', url)"
            @nativeShare="(url: string) => emit('native-share', url)"
        />
    </div>
</template>
