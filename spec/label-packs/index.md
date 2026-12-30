# Label packs

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily ships no English defaults, so every app that uses a grid-like helper used to write and translate the same
hundred-odd `labels` strings. A _label pack_ is that work done once: one JSON file per locale in
[`shared/label-packs/`](../../shared/label-packs/) holding the strings for the data grid, kanban board, calendar, Gantt chart
and filter, plus a small loader per catalog that turns a pack into the `labels` the helper takes. Added 2026-10-18.
**Sixty-three of the sixty-four packs are unreviewed machine drafts.**

## Scope

In: the pack format, the loaders (TypeScript, Nunjucks, Blazor), the 64 locales, and the checks that keep packs and helpers in step.
Out: anything that depends on how a locale writes dates (weekday and day names, period titles and announcements, the Gantt column
label, the date-time-picker labels) — build those with `Intl` or the culture; publishing
the packs as a package (not done yet). The page-header pickers' names are in: see [Picker names](#picker-names-added-2026-11-21).

## Principles and rules

- **No English default, and no fallback to another language.** A key a pack lacks leaves its label unset, so the control is unnamed
  (and the helper says so in development) rather than showing text from another language.
- **One contract, three loaders.** The pack is the contract. `shared/label-pack.ts` is the reference loader; Nunjucks and Blazor
  adapt it to their helpers' own shapes. English (`en-001`) is the base: a new string is added there first, then to every locale.
- **Reviewed or not is data.** Every pack carries `"reviewed": true | false`; only English is `true`. Flip a pack only when a native
  speaker has checked it. Screen-reader wording (names, announcements) deserves the closest review.

## The pack format

```json
{
  "locale": "ta-001",
  "reviewed": false,
  "common":  { "search": "…", "exportAnnouncement": "{count} … {format}: {filename}", … },
  "data-grid": { "pageStatus": "… {page} … {pageCount} … {rowCount}", "sortAnnouncement": { "ascending": "…", "descending": "…", "none": "…" }, … },
  "kanban-board": {}, "calendar": {}, "gantt-chart": {}, "filter": { "operators": { "contains": "…" } }
}
```

- A string is a plain label or a template with `{placeholder}`s. The placeholder names, and the argument each one reads, are the `SPEC`
  table in `shared/label-pack.ts` (for example `card=card.title` reads a property; `@collapsed` selects by the argument's value).
- An object whose keys are values (`true` / `false`, `ascending`, `e2s`, `day` …) is a **select**: the wording depends on that
  value. Export headers and the filter's operator names are plain groups.
- `common` holds what several helpers share (search, export, copy); the filter takes none of it.

## Loaders

| Catalog                                           | Use                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Svelte, React, Vue, Angular, HTML, Web Components | `labelsFor(helper, pack)` — a drop-in `messages` in Svelte (renamed from `labels` 2026-12-15, tasks.md P87-T5), still `labels` in the other catalogs until they follow. `bin/check-label-packs` fails when a pack key is missing from a helper's messages type or takes a different number of arguments.                                                        |
| Nunjucks                                          | `nunjucksLabelsFor(helper, pack, { view })` returns `{ macro, client }`: `macro` is the JSON-safe `labels` for the macro in the helper's own names and tokens (two-state labels split in two); `client` is the same pack as functions for `initX(root, { labels })`. An export announcement shows `csv` / `tsv` / `xlsx` in lower case (the helper's contract). |
| Blazor                                            | `LabelPack.FromJson(json)` then `ToDataGridLabels()`, `ToKanbanLabels()`, `ToCalendarLabels()`, `ToGanttLabels()`, `ToFilterLabels()`. Loading the JSON is the app's job. A missing key leaves the label `null`; the filter's required labels throw.                                                                                                            |

## Text size names

Every pack also has a `text-size` section: the text-size-picker's seven names (`largest`, `larger`, `large`, `normal`,
`small`, `smaller`, `smallest`) in the pack's language, and English has the three user-chosen steps below them (`tiny`,
`tinier`, `tiniest`, tasks.md P96-T40), which await drafts in the other 63 packs: they are listed in `AWAITING_DRAFTS`
(`shared/label-pack.ts`), so `bin/check-label-packs` lets a pack lack them, checks them like any key where a pack has them, and
fails once every pack has one that is still listed. Spanish, for example, reads `el más grande … el más pequeño`. `textSizeLabels(pack)`
returns them as the picker's `sizeLabels` (Blazor: `LocaleTranslations.TextSizeLabels(locale)` for `SizeLabels`); a size a
pack lacks is omitted, never filled from another language. Like the rest of the pack they are unreviewed machine drafts
(English excepted), and Cornish, Scots and Bhojpuri are lowest confidence.

Rules for the names (2026-11-24):

- **Agreement.** Each name agrees with the pack's own noun for one text size, the singular of `pickers.textSize`: French
  _taille_ gives `la plus grande`, Russian _размер_ gives `большой`. A language that does not inflect here has nothing to do.
- **Register.** A name and the picker names use the formal register where a language offers a choice: Javanese is krama. The
  rest of the Javanese pack is still ngoko, so it mixes registers until a speaker revises it.
- **Script.** A pack keeps to one script: Wu (`wuu-001`) is Simplified.
- **Case.** The names are stored in lower case, as they read inside a sentence, and the picker shows them as they are. An app
  that wants a capital writes it in JavaScript with the reader's locale (`toLocaleUpperCase(locale)` on the first grapheme):
  CSS `::first-letter` does not apply to inline boxes, and scripts without case are unaffected. The `pickers` names are
  control labels and are capitalised as each language capitalises a label.

The French, Italian, Romanian, Czech, Slovak, Croatian, Slovenian and Icelandic names were changed to agree, and the Javanese
and Wu names rewritten, on 2026-11-24, from a report by another project. They are still unreviewed drafts.

## Date-time-now-input names

Every pack also has a `date-time-now-input` section: the headless `date-time-now-input`'s three control names (`date`,
`time`, `now`), e.g. Spanish `Fecha`, `Hora`, `Ahora`. The component has no English default, so take them from here:
`dateTimeNowInputLabels(pack)` returns `{ dateLabel, timeLabel, nowLabel }`, ready to spread onto the component (Blazor:
`LocaleTranslations.DateTimeNowInputLabels(locale)` gives `Date`, `Time` and `Now` for `DateLabel`, `TimeLabel` and
`NowLabel`). A name a pack lacks is omitted, so that control stays unnamed rather than in another language. Unreviewed
machine drafts like the rest (English excepted).

## Picker names (added 2026-11-21)

Every pack also has a `pickers` section: the names of the page-header pickers and their messages, in the pack's language. The
components still ship no English default; this is the opt-in way to get a default, from a locale's pack, so an app does not
write and translate the same sixteen words. English reads:

| Key                                     | English                                         | Used for                                                                                               |
| --------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `link`                                  | Places                                          | the link-picker's button (the page links an app defines)                                               |
| `search`, `searchInput`, `searchSubmit` | Search                                          | the search-picker's button, its field and its submit; the pack's own word for search (`common.search`) |
| `theme`                                 | Themes                                          | the theme-picker's button                                                                              |
| `locale`                                | Locales                                         | the locale-picker's button (in other languages, "Languages")                                           |
| `timeZone`                              | Time Zones                                      | the time-zone-picker's button                                                                          |
| `textSize`                              | Text Sizes                                      | the text-size-picker's button                                                                          |
| `motion`                                | Motion                                          | the motion-picker's button                                                                             |
| `share`                                 | Share                                           | the share-picker's button                                                                              |
| `menu`, `settings`                      | Menu, Settings                                  | the menu-picker's and settings-picker's buttons                                                        |
| `copyLink`, `linkCopied`, `copyFailed`  | Copy link, Link copied, Could not copy the link | the share-picker's `copyLabel`, `copiedLabel` and `copyFailedLabel`                                    |
| `followDevice`                          | Follow this device                              | the theme-picker's `systemLabel`                                                                       |

Use `pickerBarLabels(pack)` for the `picker-bar`'s `labels` (its nine names), `shareLabels(pack)` for the share picker's three
messages, and `pickerLabels(pack)` for all sixteen by key (Blazor: `LocaleTranslations.PickerLabels(locale)` and
`ShareLabels(locale)`). A key a pack lacks or leaves empty is omitted, so that control stays unnamed rather than showing another
language's text. The nouns are plural because each button opens a list of them; where a language has no natural plural for a
button's name, the pack uses what a native UI would. The words are unreviewed machine drafts like the rest of the pack (English
excepted), and Cornish, Scots, Bhojpuri and Nigerian Pidgin are lowest confidence. An app can still pass its own `labels`; they win
over a pack.

## Sortable list announcements

Each pack's `sortable.moveAnnouncement` has three placeholders. The app supplies the item's accessible name as
`{item}`, its new one-based `{position}` and the list length as `{count}`. Put the result in a single polite
[`status` region](../../components/sortable-list/index.md#announcing-a-move) after a successful move.
The 63 translations outside English are unreviewed drafts.

```ts
const { moveAnnouncement } = sortableMessages(pack);
status = moveAnnouncement?.(item.name, to + 1, items.length) ?? "";
```

The TypeScript loader formats the two numbers in the pack's locale and leaves the function out for a missing
or blank template. In Blazor, `LocaleTranslations.SortableMoveAnnouncement(locale)` returns a delegate with
the same arguments. Both loaders leave text such as `{count}` inside an item name unchanged.

## Form words (added 2026-12-16)

A `forms` section in all 64 packs holds nine plain strings for the form components: `requiredText` ("(required)"),
`optionalText` ("(optional)"), `errorPrefix` ("Error:"), `save`, `cancel`, `close`, and the character counter's
`charactersLeft` ("Characters left: {count}"), `charactersOver` and `charactersUsed`. The counter's number follows a
colon, so no language needs plural forms. English is reviewed; the other 63 are unreviewed machine drafts: have a native
speaker check them, the screen-reader wording above all (the Roadmaps tracker asks the same of Welsh).

The components still ship no default. An app opts in by spreading a helper:

```svelte
<Field
  label="Email"
  required
  {...fieldMessages(pack)}>…</Field
>
<CharacterCounter
  count={n}
  max={280}
  {...characterCounterMessages(pack)}
/>
<RecordEditorDialog
  heading="Edit"
  {...recordEditorDialogMessages(pack)}
>
  <RecordEditor
    {draft}
    label="Edit"
    {...recordEditorMessages(pack)}
  />
</RecordEditorDialog>
```

`fieldMessages` gives `requiredText`, `optionalText` and `errorPrefix`; `recordEditorMessages` gives `confirmLabel` (Save),
`cancelLabel` and `errorPrefix`; `recordEditorDialogMessages` gives `closeLabel`; `characterCounterMessages` gives
`format`, writing the number in the pack's locale. A key the pack lacks is left out, never filled from another language, so a
prop set after the spread wins and a missing word falls back to the app's own. `TimeoutDialog` has no helper: its only text
prop is `label`, and its countdown is the app's.

Seven more words since 2026-12-18 (tasks.md P86-T11), in all 64 packs, unreviewed drafts except English:

| Helper                         | Component                         | Props                                                            |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------- |
| `dateFieldMessages(pack)`      | `DateField`                       | `dayLabel`, `monthLabel`, `yearLabel`                            |
| `comboboxMessages(pack)`       | `Combobox`                        | `resultsLabel(count)` ("Results: 12"), `noResultsLabel`          |
| `fileUploadMessages(pack)`     | `FileUpload`                      | `selectedLabel(count)` ("Files selected: 3")                     |
| `passwordToggleMessages(pack)` | `PasswordInputOrTextInputDiv`     | `toggleLabel` ("Show password"; the pressed state says the rest) |
| `paginationMessages(pack)`     | `PaginationNav`, `PaginationLink` | `label`, and `previous` and `next` for the links' text           |

The pagination words are the data grid's own. The date parts are in the packs, not read from `Intl.DisplayNames`, because it
answers in English for Cornish and Bhojpuri and has nothing for Scots or Wu Chinese. Names an app must choose itself (the
date's legend, the upload button, the search field) have no helper. The helpers are in the TypeScript packages; the .NET,
Kotlin and Swift loaders carry the words but have no helper for them yet.

### Session-timeout words (added 2026-12-30)

`forms` also holds `timeoutTitle` ("You are about to be signed out"), `timeoutMessage` ("You have not done anything for a
while."), `staySignedIn` and `signOut`, unreviewed machine drafts except English. `timeoutDialogMessages(pack)` gives them as
`label`, `message`, `staySignedInLabel` and `signOutLabel`. A timeout warning's words matter: have a native speaker check
them. No message names a duration; the countdown is the app's.

## With a translation library

Lily depends on no translation engine, and an app may use any. A component takes finished text or a function of a count, so a
plain dictionary is enough:

```ts
const words = {
  en: {
    email: "Email",
    choose: "Choose files",
    files: (n: number) => (n === 1 ? "1 file chosen" : `${n} files chosen`),
  },
  cy: {
    email: "E-bost",
    choose: "Dewis ffeiliau",
    files: (n: number) => `Ffeiliau a ddewiswyd: ${n}`,
  },
};
```

```svelte
<Field
  {...fieldMessages(pack)}
  label={words[lang].email}>…</Field
>
<FileUpload
  label={words[lang].choose}
  {...fileUploadMessages(pack)}
  selectedLabel={words[lang].files}
/>
```

Spread the pack first and put the app's own words after it: the later prop wins. The app's words name its own things; the
pack supplies the words every form repeats.

## Locales

`ar bg bh bn cs cy da de el en es et eu fa fi fr ga gu ha hi hr hu id it ja jv ko lt lv mr mt nl pa pl pt ro ru sk sl sv ta te tr ur vi zh`,
each as `<code>-001`. `bh-001` follows the requested tag; Bhojpuri's ISO code is `bho`. Right-to-left packs (`ar`, `fa`, `ur`) keep their
placeholders in logical order.

## Regional variants (policy, 2026-10-31, P17-T8)

The pack tag is `<language>-001` (001 = the world region): one pack per language, written to be intelligible wherever the
language is read. A regional pack is added only when a region's usage differs enough in the strings the helpers show that
the language-level pack would be wrong or awkward there, and only with a native reviewer from that region.

- **Name.** `<language>-<region>` with the region as UN M.49 or ISO 3166 (`pt-BR`, `fr-CA`, `es-419`), and the script
  subtag where the language has two (`zh-Hant` for Traditional, with `zh-TW` or `zh-HK` only when a place's wording
  differs from it).
- **Fall back to the language pack, never to English.** A region with no pack uses its language pack (`pt-BR` before
  review loads `pt-001`); a key a regional pack lacks stays unset, as for any pack. A regional pack holds only the keys
  that differ, and `bin/check-label-packs` must be extended to accept that before the first one is added.
- **Candidates, in order of need.** `pt-BR` (the larger Portuguese-reading population; `pt-001` follows neither
  variety consistently), `es-419` (Latin America, with `es-MX` only if its wording differs from `es-419`), `zh-Hant`
  (Traditional script; `zh-001` is Simplified), `fr-CA`, `en-IN`, `en-ZA` and `en-NG` (English wording and date habits
  differ little in these strings, so these are the last to add), and Arabic and Swahili regionals only on request.
- **Not variants.** Spelling-only differences (colour/color) in English: `en-001` already uses neutral wording, and the
  consumer's `Intl` handles dates and numbers.

## Missing languages (priority list, 2026-10-31, P17-T8)

The 64 packs are 53 percent European by count. Add languages in this order, by speakers (approximate, first and second
language) and by how little of the region's reading population the existing packs reach. Each new pack is an unreviewed
draft until a native speaker checks it.

| Order | Languages                                                          | Why                                                                                  |
| ----- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| 1     | Amharic, Yoruba, Igbo, Zulu, Xhosa, Somali                         | Sub-Saharan Africa has three packs (Hausa, Swahili, Nigerian Pidgin) for 1.2 billion |
| 2     | Nepali, Sinhala, Burmese, Malayalam, Odia, Pashto                  | South Asia and Myanmar, tens of millions of speakers each                            |
| 3     | Kazakh, Uzbek, Azerbaijani, Georgian, Armenian, Mongolian, Kurdish | Central Asia and the Caucasus                                                        |
| 4     | Afrikaans, Catalan, Maori, Quechua                                 | Large or officially supported communities with no pack                               |

Adding one is: create `<code>-001.json` from `en-001`, run `bin/check-label-packs`, and list it under Locales.
The list is a plan, not a commitment; a funded native reviewer moves a language up.

## Voice and tone (2026-11-23)

A screen-reader user experiences a product through its writing, so the labels are part of the interface. For the English
pack (`en-001`) and for anyone translating it:

- **Plain words.** The shortest word a reader knows. "Use", not "utilise"; "Show", not "Display the contents of".
- **A button names its verb.** "Save changes", "Delete patient record", "Send message", never "OK", "Submit" or "Yes" alone. The
  accessible name should still say what happens when read out of context in a list of controls.
- **An error says what happened and what to do next.** "The date is not in the calendar. Enter a day from 1 to 31." Never blame
  the reader, never only "Invalid".
- **No humour in errors, status or warnings.** A joke costs a reader in difficulty more than it gives anyone else.
- **One word for one thing**, as in the [glossary](../glossary/index.md): do not alternate "remove", "delete" and "clear".
- **Translate the meaning, not the words.** A translator keeps a label as short as the English one where the language allows, and a
  native speaker checks the screen-reader wording before a pack is marked reviewed.

Source: Alla Kholmatova's _Design Systems_ (2017), chapter 9, on voice and tone; Léonie Watson's point that a screen-reader user
experiences a product through its writing. See [lessons/smashing-magazine-design-systems](../lessons/smashing-magazine-design-systems/index.md).

## Acceptance criteria

- [x] Every pack has the English pack's keys, none empty, and each string keeps exactly the placeholders English uses (`bin/check-label-packs`, in `bin/test`).
- [x] The Svelte helpers and the five TypeScript ports still have every key a pack holds, with matching argument counts (same script; `KNOWN_GAPS` lists what a port has not received yet, today the HTML and Web Components Gantt charts' `savingEdit` and `saveFailed`).
- [x] Every Nunjucks package renders its macro with every pack and leaves no placeholder in a visible label (`*.label-pack.test.ts`).
- [x] Every Blazor package builds its labels from every pack (`*LabelPackTests.cs`).
- [x] `shared/label-pack.test.ts` and `shared/label-pack-nunjucks.test.ts` build every label from every pack.
- [x] Picker names (2026-11-21): a `pickers` section in all 64 packs; `pickerLabels`, `pickerBarLabels` and `shareLabels` in
      `shared/label-pack.ts` (every pack names every picker; the search labels reuse the pack's own word for search), and
      `PickerLabels` and `ShareLabels` in the Blazor loader. The Nunjucks macros and the site's own picker bar do not use them yet.
- [ ] Native-speaker review of the 63 draft packs (Welsh included).
- [x] Packaged (2026-10-18, not yet published): `@lilydesignsystem/locale-translations` (npm, one flat export per locale; the `reviewed` flag, not a path, marks a draft) and `LilyDesignSystem.Blazor.LocaleTranslations` (NuGet, packs embedded). Each pack also holds `direction`, `endonym` and `exonyms`.

## Related topics

[helpers](../helpers/index.md) · [internationalization](../internationalization/index.md) · [testing](../testing/index.md) · [tooling](../tooling/index.md)

## Sources

[`shared/label-pack.ts`](../../shared/label-pack.ts) · [`shared/label-pack-nunjucks.ts`](../../shared/label-pack-nunjucks.ts) ·
[`shared/label-packs/`](../../shared/label-packs/index.md) · [`bin/check-label-packs`](../../bin/check-label-packs) ·
[`LabelPacks.cs`](../../lily-design-system-blazor-data-grid/LabelPacks.cs)

## Plurals (added 2026-12-15, tasks.md P87-T13)

A message that takes a count may hold CLDR plural forms in place of one string:

```json
"cardCount": { "one": "{count} card", "other": "{count} cards" }
```

`labelsFor` chooses the form with `Intl.PluralRules` for the pack's `locale`: an exact `=0`, `=1`, … first, then the
language's category (`zero`, `one`, `two`, `few`, `many`, `other`), then `other`. The `count` argument chooses, or the
message's only numeric argument; with neither, `other` is used. The helper receives finished text and holds no plural logic,
as [AGENTS/internationalization.md](../../AGENTS/internationalization.md) requires. A message with a `@` select (such as
`sortAnnouncement`) is not a plural, and a plain string such as `"Cards: {count}"` stays valid.

`bin/check-label-packs` reads a plural value as one message: `other` is required, every category the pack's language uses
must have its form (Welsh needs all six), and the placeholders of all the forms together must match English. A form may
leave `{count}` out ("One card").

Every loader reads plural forms (2026-12-18). The .NET, Kotlin and Swift loaders and a Nunjucks macro have no plural
rules to call, so each pack carries its language's: `pluralCategories`, 201 digits, each an index into `zero`, `one`, `two`,
`few`, `many`, `other`. The digit at 0 to 199 is that number's category, a number from 200 up uses 100 plus its last two
digits, and the last digit is a multiple of a million. `bin/check-label-packs` holds it to CLDR and
`--write-plurals` writes it. Cornish alone differs from this from 1,000 up.

- **Svelte, React, Vue, Solid, Angular, HTML, Web Components:** `labelsFor`, with `Intl.PluralRules`. `Intl` has no rules for Scots
  or Wu Chinese and would use those of the machine's own language, so there the pack's table decides.
- **Blazor:** `LabelPack`, through every function label; `PluralCategory(count)` gives the category alone.
- **Nunjucks:** `nunjucksLabelsFor` leaves the forms in `macro` with `macro.pluralCategories`; the kanban macro and the
  clients (`shared/plural-form.ts`) choose one. Pass both on, as `labels: macro` does.
- **Kotlin and Swift:** `plural(count, path…)`. `string(path…)` is null for a message with plural forms.

The English pack holds plural forms where "1 rows" was wrong (`searchAnnouncement`, `copyAnnouncement`, `pageStatus`,
`filterAnnouncement`, `laneCount`, `moveManyAnnouncement`, `undoManyAnnouncement`), and the Welsh pack where the noun
mutates after the number ("2 gerdyn", "3 cherdyn"; a draft, like the rest of it). The other 62 packs keep plain strings
until somebody drafts their forms. A pack with plural forms needs a loader from 2026-12-18 or later: update the packs and the
Blazor or Nunjucks helpers together.

A form need not name every number (added 2026-12-18, the Roadmaps tracker): "No matches" may leave out `{count}` and keep
any name or destination, and `unknownPlaceholders` only rejects a placeholder the parameters do not supply. An app that
writes its numbers itself passes `labelsFor(helper, pack, { formatNumber })`: the form is still chosen from the number,
then `formatNumber` writes the counts, positions and totals in place of the pack locale's `Intl.NumberFormat`. Every other
value, such as an identifier or a date, is written as the app passes it.
