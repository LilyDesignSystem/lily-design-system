// The page-header picker names, from the label packs (spec/label-packs, "Picker names"): one `pickers` section per language,
// English built in and every other fetched for the page that needs it (tasks.md P99-T20). A language's names are its own pack's;
// where the pack lacks a key the site's own hand-written name for that language fills it, never another language's.
import {
    pickerBarLabels,
    shareLabels,
    type LabelPack,
    type PickerLabels,
    type ShareLabels,
} from "@lilydesignsystem/svelte-locale-translations";
import { pickers as englishPickers } from "../../node_modules/@lilydesignsystem/svelte-locale-translations/label-packs/en-001.json";

const LOADERS = import.meta.glob<Record<string, string>>(
    [
        "../../node_modules/@lilydesignsystem/svelte-locale-translations/label-packs/*-001.json",
        "!../../node_modules/@lilydesignsystem/svelte-locale-translations/label-packs/en-001.json",
    ],
    { import: "pickers" },
);
const SECTIONS: Record<string, Record<string, string>> = { en: englishPickers };

/** Fetch a locale's `pickers` section: its language's pack, `cy-001` for `cy-gb`. The root layout does, before rendering. */
export async function loadPickers(locale: string): Promise<void> {
    const language = locale.split("-")[0];
    const load = Object.entries(LOADERS).find(([path]) =>
        path.endsWith(`/${language}-001.json`),
    )?.[1];
    if (!SECTIONS[language] && load) SECTIONS[language] = await load();
}

/** A loaded locale's `pickers` section, or none. */
function section(locale: string): Record<string, string> | undefined {
    return SECTIONS[locale.split("-")[0]];
}

/** The picker bar's names for a locale; `fallback` (the site's own) fills any key the pack leaves out. */
// Generic in the fallback, so a caller that supplies every name (the site's own strings) gets every name back, which is
// what the picker bar requires; a pack only ever replaces a name, never removes one.
export function sitePickerLabels<T extends PickerLabels>(locale: string, fallback: T): T {
    const pickers = section(locale);
    if (!pickers) return fallback;
    return {
        ...fallback,
        ...pickerBarLabels({ locale, reviewed: false, pickers } as unknown as LabelPack),
    };
}

/** The share picker's copy-link words for a locale, or none where the pack has no such words. */
export function siteShareLabels(locale: string): ShareLabels {
    const pickers = section(locale);
    return pickers ? shareLabels({ locale, reviewed: false, pickers } as unknown as LabelPack) : {};
}

/** One picker's name from the English pack, for the pages that are only in English (P41-T9); a missing name throws. */
export function englishPickerName(key: keyof PickerLabels): string {
    const name = sitePickerLabels<PickerLabels>("en-gb", {})[key];
    if (!name) throw new Error(`The English label pack has no picker name "${key}"`);
    return name;
}
