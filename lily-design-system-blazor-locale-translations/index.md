# Lily Design System™ Blazor locale translations

`LilyDesignSystem.Blazor.LocaleTranslations` — the 64 per-locale label packs, embedded in the assembly, so a Blazor app needs no file path or `HttpClient` to load one.

```csharp
var pack = LabelPack.FromJson(LocaleTranslations.Json("cy-001"));   // LabelPack: the data-grid package
<DataGrid Labels="pack.ToDataGridLabels()" … />
```

| Member                                        | What it is                                                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Locales`                                     | The 64 locale tags.                                                                                            |
| `Json(locale)`                                | One pack's JSON text.                                                                                          |
| `Endonym(locale)`, `Exonym(locale, inLocale)` | The language's name in itself and in another pack's language (none for Bhojpuri).                              |
| `Reviewed(locale)`                            | Only `en-001` is reviewed; the other 63 are machine drafts, so have a native speaker read one before it ships. |

The packs are the npm package `@lilydesignsystem/locale-translations`'s files (edited in `shared/label-packs/`); this package embeds that copy.

## Sortable lists

Use `LocaleTranslations.SortableMoveAnnouncement(locale)` to get the function that announces a move.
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

The localized display names of IANA time zones, one pack per locale (all 64), for `TimeZonePicker`:

```csharp
IReadOnlyDictionary<string, (string Standard, string? Daylight)> names = LocaleTranslations.ZoneNames("fr-001");
// <TimeZonePicker Locale="fr" Names="@names" />
```

`ZoneNameLocales`, `ZoneNamesJson(locale)` and `ZoneNamesCldrVersion(locale)` are the rest of the API. A zone CLDR has no name for in a language is not in its pack, never filled from another language; Cornish, Scots and Wu have none at all. The CLDR licence notice ships in the package. See [spec/zone-names](../spec/zone-names/index.md).
