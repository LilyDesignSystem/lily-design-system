// UI chrome strings for the /<code>/ tree: nav, footer, picker
// labels, and the localized home page's hero/card copy. Deeper content
// (tutorials, component docs, etc.) is not translated yet — see
// spec/locales-for-global-sharing-with-svelte/index.md's "starts empty"
// rollout note.
//
// Proper nouns ("Lily", "Lily Design System", "GitHub") are left
// unconverted per that spec's "Guard against corruption" rule.

export type UiStrings = {
    skipLink: string;
    nav: {
        /** The accessible name of the header's main <nav>; a screen reader adds "navigation". */
        label: string;
        home: string;
        components: string;
        tutorials: string;
        examples: string;
        skills: string;
        help: string;
        about: string;
        github: string;
    };
    footer: {
        license: string;
        trademark: string;
        why: string;
    };
    pickerLabels: {
        theme: string;
        locale: string;
        textSize: string;
        share: string;
        link: string;
        search: string;
        searchInput: string;
        searchSubmit: string;
    };
    home: {
        heroTitle: string;
        heroTagline: string;
        frameworks: string;
        tutorials: { heading: string; description: string };
        components: { heading: string; description: string };
        examples: { heading: string; description: string };
        /** The three tiles added 2026-11-21 (P41-T8). A language without them shows the English words, see `homeTile`. */
        styles?: { heading: string; description: string };
        compare?: { heading: string; description: string };
        accessibility?: { heading: string; description: string };
    };
};

const en: UiStrings = {
    skipLink: "Skip to main content",
    nav: {
        label: "Main",
        home: "Home",
        components: "Components",
        tutorials: "Tutorials",
        examples: "Examples",
        skills: "Skills",
        help: "Help",
        about: "About",
        github: "GitHub",
    },
    footer: {
        license: "Free open source.",
        trademark: "Lily™ and Lily Design System™ are trademarks.",
        why: "Why Lily",
    },
    pickerLabels: {
        theme: "Theme",
        locale: "Language",
        textSize: "Text size",
        share: "Share",
        link: "Places",
        search: "Search",
        searchInput: "Search terms",
        searchSubmit: "Search",
    },
    home: {
        heroTitle: "Build web designs better.",
        heroTagline:
            "Lily is a free open-source user-centred design system with hundreds of components, dozens of themes, and all major frameworks.",
        frameworks: "Supported frameworks",
        tutorials: {
            heading: "Tutorials",
            description: "Learn Lily step by step, in whichever framework you use.",
        },
        components: {
            heading: "Components",
            description:
                "Hundreds of reusable, accessible components, each documented and demonstrated.",
        },
        examples: {
            heading: "Examples",
            description: "Seven complete, styled reference applications you can clone and adjust.",
        },
        styles: {
            heading: "Styles",
            description: "Principles, colours, typographies, icons, layouts and page templates.",
        },
        compare: {
            heading: "Compare",
            description: "How Lily relates to other design systems, said fairly.",
        },
        accessibility: {
            heading: "Accessibility",
            description: "What is verified, what is not, and how to report a problem.",
        },
    },
};

// The four English variants share this chrome-string set verbatim: none
// of these particular strings happen to have a US/UK spelling difference
// (no "colour"/"color", "organise"/"organize", etc. among them). The
// divergence that matters for these locales shows up in deeper prose
// content, not in nav/footer/picker labels.
// US spelling: "centered" where en, en-gb and en-gb-oxendict say "centred".
const enUs: UiStrings = {
    ...en,
    home: {
        ...en.home,
        heroTagline:
            "Lily is a free open-source user-centered design system with hundreds of components, dozens of themes, and all major frameworks.",
    },
};

// English is built in: it is the fallback and most of the site. Every other language is its own file in ./ui/, loaded
// for the page that needs it, so no page downloads a language it does not show (tasks.md P99-T20).
const LOADERS = import.meta.glob<UiStrings>("./ui/*.ts", { import: "default" });
const loaded: Record<string, UiStrings> = { en };

/** Fetch a locale's strings, which are its language's: `cy-gb` reads ui/cy.ts. The root layout does, before rendering. */
export async function loadUi(locale: string): Promise<void> {
    const language = locale.split("-")[0];
    const load = LOADERS[`./ui/${language}.ts`];
    if (!loaded[language] && load) loaded[language] = await load();
}

/** A locale's UI chrome strings, English when the site has none for it. `loadUi(locale)` comes first. */
export function ui(locale: string): UiStrings {
    if (locale === "en-us") return enUs;
    return loaded[locale.split("-")[0]] ?? en;
}

/** The six tiles after the home page hero, in order (spec/homepage). */
export const HOME_TILES = [
    "tutorials",
    "components",
    "examples",
    "styles",
    "compare",
    "accessibility",
] as const;
export type HomeTile = (typeof HOME_TILES)[number];

/**
 * A tile's words in a language, or the English words when that language has none for it: never blank, never a key.
 */
export function homeTile(locale: string, tile: HomeTile): { heading: string; description: string } {
    return ui(locale).home[tile] ?? en.home[tile]!;
}
