# Lily Design System™ locale translations

`@lilydesignsystem/locale-translations` — the strings the grid-like helpers need (`data-grid`, `kanban-board`, `calendar`, `gantt-chart`, `filter`), one JSON pack per locale, and the loaders that turn a pack into a ready `labels` object.

Lily ships no English defaults, so every app used to write and translate about 185 strings per helper itself. A pack is that work done once.

```ts
import { labelsFor } from "@lilydesignsystem/locale-translations";
import cy from "@lilydesignsystem/locale-translations/cy-001";

<DataGrid label="…" labels={labelsFor("data-grid", cy)} … />
```

Most developers should install the package named for their framework — `@lilydesignsystem/{svelte,react,vue,angular,html,web-components,nunjucks}-locale-translations` (npm) or `LilyDesignSystem.Blazor.LocaleTranslations` (NuGet). They hold the same packs; this generic package carries both loaders and suits tooling that serves no single framework.

## What is in it

| Export                                             | What it is                                                                                                                                                                                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@lilydesignsystem/locale-translations/<locale>`   | One pack, e.g. `en-001`, `cy-001`, `ta-001`. 64 locales, all at the same level.                                                                                                                                                                                                      |
| `labelsFor(helper, pack)`                          | A ready `labels` for the Svelte, React, Vue, Angular, HTML and Web Components helpers.                                                                                                                                                                                               |
| `nunjucksLabelsFor(helper, pack)`                  | `{ macro, client }` for the Nunjucks macros and clients.                                                                                                                                                                                                                             |
| `pack.endonym`, `pack.exonyms`, `pack.direction`   | The language's name in itself (`Cymraeg`), its name in each other pack's language (`exonyms["en-001"]` is `Welsh`), and `ltr` / `rtl`. Enough to list every language in its own and the reader's language, as a locale picker does. Bhojpuri has no exonyms yet. From `locales.tsv`. |
| `LabelPack`, `LabelHelper`, `SPEC`, `fillTemplate` | Types and the template contract.                                                                                                                                                                                                                                                     |

## Reviewed or not

Every pack carries `"reviewed": true | false`. Only English (`en-001`) is reviewed. The other 63 are machine drafts that no native speaker has read; check `pack.reviewed` and have a native speaker read a pack, screen-reader wording especially, before it ships in a product. A key a pack lacks leaves that label unset, never another language. Dates stay out of packs: use `Intl`.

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

## Time zone names (Unicode CLDR)

The localized display names of IANA time zones, one pack per locale (all 64), for the time zone pickers:

```ts
import { zoneNamesFrom } from "@lilydesignsystem/locale-translations";
import fr from "@lilydesignsystem/locale-translations/zone-names/fr-001";

const names = zoneNamesFrom(fr); // the time zone picker's `names` input
```

A pack names about 425 zones, with the daylight name where a zone has one (`Europe/Paris`: `heure normale d’Europe centrale`, `heure d’été d’Europe centrale`). A zone CLDR has no name for in a language is not in its pack, never filled from another language; Cornish, Scots and Wu have none at all. The packs are generated by `bin/generate-zone-names` from the CLDR in Node's ICU (the version is in each pack), and the CLDR licence notice ships in `zone-names/UNICODE-LICENSE.txt`. See [spec/zone-names](../spec/zone-names/index.md).

## Source

The packs and loaders are edited in the monorepo's `shared/` directory and copied here by `bin/sync-shared-modules`; never edit a copy. Full contract: [shared/label-packs/index.md](../shared/label-packs/index.md) and [spec/label-packs](../spec/label-packs/index.md).
