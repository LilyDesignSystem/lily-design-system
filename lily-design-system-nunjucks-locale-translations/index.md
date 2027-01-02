# Lily Design System™ Nunjucks locale translations

`@lilydesignsystem/nunjucks-locale-translations` — the strings the Nunjucks grid-like helpers need, one JSON pack per locale (64), and the loader that turns a pack into a ready `labels` object.

Lily ships no English defaults, so every app used to write and translate about 185 strings per helper itself. A pack is that work done once.

```ts
import { nunjucksLabelsFor } from "@lilydesignsystem/nunjucks-locale-translations";
import cy from "@lilydesignsystem/nunjucks-locale-translations/cy-001" with { type: "json" };

const { macro, client } = nunjucksLabelsFor("data-grid", cy);
// {{ dataGrid({ …, labels: macro }) }}      initDataGrid(root, { labels: client })
```

`nunjucksLabelsFor(helper, pack)` returns `{ macro, client }`: `macro` is the JSON-safe `labels` for the macro, `client` the same pack as functions for `initX(root, { labels })`; `labelsFor` is exported too.

## Which package

All nine catalogs have their own package so you install the one that matches your framework: `@lilydesignsystem/{svelte,react,solid,vue,angular,html,web-components,nunjucks}-locale-translations` (npm) and `LilyDesignSystem.Blazor.LocaleTranslations` (NuGet). The packs are identical in every one; the generic `@lilydesignsystem/locale-translations` carries the same files and both loaders for tooling that serves no one framework.

## What a pack holds

The `labels` for each helper, plus `locale`, `reviewed`, `direction`, `endonym` and `exonyms` (the language's name in itself and in each other pack's language; none yet for Bhojpuri). Only English (`en-001`) is reviewed; the other 63 are machine drafts, so check `pack.reviewed` and have a native speaker read one, screen-reader wording especially, before it ships in a product. A key a pack lacks leaves that label unset, never another language. Dates stay out of packs: use `Intl`.

## Sortable lists

Use `sortableMessages(pack).moveAnnouncement` to get the function that announces a move.
Pass the item's name, its new position starting at one, and the list length. Put the result in a single
polite status region after a successful move. The 63 translations outside English are unreviewed drafts.

## Text size names

Every pack also has a `text-size` section: the text-size-picker's ten names (`largest`, `larger`, `large`, `normal`,
`small`, `smaller`, `smallest`, `tiny`, `tinier`, `tiniest`) in the pack's language, e.g. Spanish `el más grande … el más pequeño`. `textSizeLabels(pack)`
returns them as the picker's `sizeLabels` (Blazor: `LocaleTranslations.TextSizeLabels(locale)` for `SizeLabels`); a size a
pack lacks is omitted, never filled from another language. Like the rest of the pack they are unreviewed machine drafts
(English excepted), and Cornish, Scots and Bhojpuri are lowest confidence.

## Date-time-now-input names

Every pack also has a `date-time-now-input` section: the headless `date-time-now-input`'s three control names (`date`,
`time`, `now`), e.g. Spanish `Fecha`, `Hora`, `Ahora`. The component has no English default, so take them from here:
`dateTimeNowInputLabels(pack)` returns `{ dateLabel, timeLabel, nowLabel }`, ready to spread onto the component (Blazor:
`LocaleTranslations.DateTimeNowInputLabels(locale)` gives `Date`, `Time` and `Now` for `DateLabel`, `TimeLabel` and
`NowLabel`). A name a pack lacks is omitted, so that control stays unnamed rather than in another language. Unreviewed
machine drafts like the rest (English excepted).

## Picker names (added 2026-11-21)

Every pack has a `pickers` section: the page-header pickers' accessible names and the share messages, in that language (64 languages; 63 are
unreviewed machine drafts). The names are plural nouns on purpose ("Themes", "Locales", "Text Sizes"). The picker components ship no default,
so an app opts in. The package re-exports `pickerBarLabels` and `shareLabels`, which return plain objects with the keys the Nunjucks `pickerBar`
macro and `sharePicker` macro take, so no Nunjucks-specific helper is needed:

```js
import { pickerBarLabels, shareLabels } from "@lilydesignsystem/nunjucks-locale-translations";
import cy from "@lilydesignsystem/nunjucks-locale-translations/cy-001" with { type: "json" };

// {{ pickerBar({ labels: pickerNames, themesUrl: "/assets/themes/", locales: [...] }) }}
const pickerNames = pickerBarLabels(cy); // { link, search, searchInput, searchSubmit, theme, locale, timeZone, textSize, share }
const shareMessages = shareLabels(cy); // { copyLabel, copiedLabel, copyFailedLabel }, for the share picker's own props
```

A name the pack lacks is left out, so that control stays unnamed rather than showing another language's text.
`lily-design-system-nunjucks-picker-bar/picker-bar.packs.test.ts` renders the real macro with the names of six packs.

## Time zone names (Unicode CLDR)

The localized display names of IANA time zones, one pack per locale (all 64), for the time zone pickers:

```ts
import { zoneNamesFrom } from "@lilydesignsystem/nunjucks-locale-translations";
import fr from "@lilydesignsystem/nunjucks-locale-translations/zone-names/fr-001";

const names = zoneNamesFrom(fr); // the time zone picker's `names` input
```

A pack names about 425 zones, with the daylight name where a zone has one (`Europe/Paris`: `heure normale d’Europe centrale`, `heure d’été d’Europe centrale`). A zone CLDR has no name for in a language is not in its pack, never filled from another language; Cornish, Scots and Wu have none at all. The packs are generated by `bin/generate-zone-names` from the CLDR in Node's ICU (the version is in each pack), and the CLDR licence notice ships in `zone-names/UNICODE-LICENSE.txt`. See [spec/zone-names](../spec/zone-names/index.md).

## Source

Edited in the monorepo's `shared/` and copied here by `bin/sync-shared-modules`; never edit a copy. Contract: [spec/label-packs](../spec/label-packs/index.md).
