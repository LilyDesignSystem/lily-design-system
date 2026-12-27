# Internationalization

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™ headless components ship zero hardcoded user-facing strings: every label, message, and announcement is supplied by the consumer through stable prop names, and locale-specific formatting and bidi layout are the consumer's concern.

## Scope

This topic covers how user-facing text and locale behaviour move across the headless boundary: the no-hardcoded-strings rule, the stable text-prop name set, locale-aware formatting props, announced (live-region) text, link/anchor text, plural/gender/conditional copy, and right-to-left / bidirectional layout.

It explicitly does **not** cover: visual styling of text (see [theme](../theme/index.md)), the example apps' concrete English demo copy and `Intl.*` wiring (see [examples](../examples/index.md)), or the ARIA roles themselves (see [accessibility](../accessibility/index.md)). Lily does not bundle a translation library, message catalogue, or locale database.

## Principles and rules

- **Worldwide equity.** The target is every country, region and federation, not just the United States or the United Kingdom. Any standard, protocol, convention, locale, identifier format, calendar, address or name shape, unit system, or the like that a component, helper, theme or example adopts must give countries, regions and federations worldwide equitable capabilities. A feature that works for one place's conventions only (a single postal-code or phone format, a Gregorian-only or Monday-first calendar, a given-name/family-name split, one currency or measurement system) is a defect to fix or a documented gap to schedule, not a default. When a standard is regional, say so in the component's docs and offer the equivalent for other regions or a neutral, consumer-supplied alternative.
- **No hardcoded user-facing strings inside components.** Every label, description, placeholder, error message, action verb, and announcement is a prop / parameter / slot supplied by the consumer.
- **Stable text-prop names across frameworks.** New components reuse the canonical names rather than inventing synonyms.
- **Locale-aware components take the locale identifier as a prop.** Components that render dates, numbers, currencies, or measurements accept the relevant identifier (`currencyCode`, `locale`, etc.) and either pass it through to `Intl.*` formatters or expose it via a `data-*` attribute. Components do not pick a default locale.
- **Announced regions accept their text as props.** Components that mark a region for screen-reader announcement (e.g. `Notification`, `Toast`, `Alert`, `SuperBanner`) accept the announced text and ARIA labels as props; the `role` / `aria-live` / `aria-atomic` attributes are baked in but the content is always consumer-supplied.
- **Anchors and links never embed default visible text.** Content comes from `children` (slot / `ChildContent`); icon-only links take an explicit `label` prop that drives `aria-label`.
- **Plural, gender, and conditional copy belong to the consumer.** Components do not embed `count !== 1 ? "items" : "item"` logic; they accept the already-rendered string.
- **RTL / bidi is inherited.** Right-to-left and bidirectional text are inherited from the consumer's `dir` attribute and CSS; components do not assume LTR layout in their structural HTML.

## Keyboard type-ahead

In listboxes and grids that use `shared/typeahead.ts`, an unmodified printable initial representable as one Unicode
scalar after NFC normalization can move the cursor. For example, pressing `𠮷` moves to the next label starting with
`𠮷`. Pressing it again advances to the following match and wraps at the end. The same rule applies to a Hangul
syllable such as `가`, even though search folding decomposes it into two Jamo. Typing a different letter extends the
prefix and can keep the current match. Precomposed `é` and decomposed `e\u0301` match the same labels. The matcher
ignores printable key events during IME composition. Space retains the control's activation behavior.

Menus, tree widgets and wheel pickers also accept a single printable Unicode initial after NFC normalization. Menus
and trees match each initial on its own. Wheel pickers accept a growing prefix and skip disabled options when cycling.
A browser exercise for input method editor (IME) composition is tracked in
[Phase 39](../../tasks.md#phase-39--worldwide-keyboard-navigation).
Search folding also removes combining marks across scripts. For example, searching for `कु` currently matches `की`.
P39-T4 tracks this distinction because the two vowel signs carry different information.

## Stable text-prop names

These names are reused across every framework. Prefer them over synonyms.

| Prop           | Purpose                                            |
| -------------- | -------------------------------------------------- |
| `label`        | Accessible / visible name for a control or region. |
| `description`  | Supporting descriptive text.                       |
| `placeholder`  | Input placeholder text.                            |
| `error`        | Validation / error message text.                   |
| `helpText`     | Inline help / hint text.                           |
| `dismissLabel` | Accessible name for a dismiss / close affordance.  |
| `loadingLabel` | Announced text for a loading / busy state.         |
| `confirmLabel` | Text for a confirm / primary action.               |
| `cancelLabel`  | Text for a cancel / secondary action.              |

## Locale-aware formatting

Locale-sensitive components take the identifier as a prop and never default it.

| Prop           | Example consumers                    | Typical use                               |
| -------------- | ------------------------------------ | ----------------------------------------- |
| `locale`       | date, number, measurement components | passed to `Intl.*` or exposed via `data-` |
| `currencyCode` | currency-input and related views     | passed to `Intl.NumberFormat`             |

```tsx
// Consumer supplies locale + currencyCode; component never assumes one.
<CurrencyInput
  label="Amount"
  locale="en-GB"
  currencyCode="GBP"
  value={amount}
  onChange={setAmount}
/>
```

The component either formats via `Intl.*` with the supplied identifier, or surfaces it as a `data-*` attribute (e.g. `data-currency-code`) so the consumer's CSS/JS can format and display.

## Announced regions

Live-region components own the ARIA plumbing but never the words.

| Concern                              | Owner     |
| ------------------------------------ | --------- |
| `role` / `aria-live` / `aria-atomic` | component |
| announced text content               | consumer  |
| ARIA labels for the region           | consumer  |

```tsx
// role + aria-live are baked in; the message text is a prop.
<Toast
  label="Saved"
  description="Your changes have been saved."
/>
```

## Links and anchors

```tsx
// Text link: content via children, never a baked-in default.
<BreadcrumbLink href="/">{homeText}</BreadcrumbLink>

// Icon-only link: explicit label drives aria-label.
<ActionLink href="/settings" label={settingsText} />
```

## Plurals, gender, conditional copy, and direction

- The consumer computes plural / gendered / conditional strings and passes the final string in. Components accept rendered text, not counts-plus-templates.
- Direction inherits from the consumer: set `dir="rtl"` (or `dir="auto"`) on an ancestor and the consumer's CSS handles mirroring. Component markup uses logical structure and does not assume LTR.

## Locale routes (the docs site)

The headless layer picks no locale, but the docs site (`lilydesignsystem.github.io`) is itself localised, and its conventions are the
reference for any app built on Lily. The full contract is the site's own
[`spec/locales-for-global-sharing-with-svelte`](../../lilydesignsystem.github.io/spec/locales-for-global-sharing-with-svelte/index.md);
the binding rules are:

- **Locale directory names are `<language>-<region>`**, lowercase: a two- or three-letter language code, a hyphen, and a region — a
  two-letter country code (`cy-gb`, `en-us`, `zh-cn`) or the UN M49 code `001` ("world") for a language's _international_ locale
  (`en-001`, `fr-001`). **There are no bare-language directories** (`/en/` is not a route). **There is no `/locales/` URL prefix since 2026-10-07:** a locale is served at `/<code>/` (`/en-us/`, `/cy-gb/help/`); only the list of locales stays at `/locales/`, and the old `/locales/<code>/` URLs were removed (404), not redirected. The one existing extra segment is
  `en-gb-oxendict` (British English, Oxford spelling, which has no standard subtag). `bin/test` enforces the rule on
  `src/routes/`.
- **The tree is `/<code>/`**, one thin page per locale around a shared template; `/` is the default locale `en-001` and is the
  untranslated, canonical English site. There are 111 locales (2026-10-20: 96 added, each non-English language also gaining the eight translated main pages; the 52 languages added that day are machine drafts pending native-speaker review, and the Wu Chinese (`wuu`) pages were derived from the Simplified Chinese pages by Shanghainese function-word substitution rather than translated afresh, Cornish (`kw`) is the lowest-confidence draft): `ar-001 bg-001 bg-bg bh-001 bn-001 cs-001 cs-cz cy-001 cy-gb da-001 da-dk de-001 de-at de-de el-001 el-cy el-gr en-001 en-gb en-gb-oxendict en-us es-001 es-es et-001 et-ee eu-001 eu-es fa-001 fi-001 fi-fi fr-001 fr-be fr-fr ga-001 ga-ie gd-001 gd-gb gu-001 ha-001 he-001 hi-001 hi-in hr-001 hr-hr hu-001 hu-hu id-001 id-id is-001 is-is it-001 it-it ja-001 ja-jp jv-001 km-001 km-kh kn-001 ko-001 ko-kr kw-001 kw-gb lb-001 lb-lu lo-001 lo-la lt-001 lt-lt lv-001 lv-lv mr-001 ms-001 mt-001 mt-mt nb-001 nb-no nl-001 nl-nl pa-001 pcm-001 pl-001 pl-pl pt-001 pt-pt ro-001 ro-ro ru-001 sco-gb sk-001 sk-sk sl-001 sl-si sv-001 sv-se sw-001 sw-tz ta-001 te-001 th-001 th-th tl-001 tr-001 tr-tr uk-001 ur-001 vi-001 vi-vn wuu-001 yue-001 zh-001 zh-cn`. Component docs and the per-framework tutorials are still English-only, and the translated home page says so in its own language.
- **The eight main pages are translated too (2026-10-07).** About, Why Lily, Accessibility, Help, Comparisons, Tutorials, Examples and
  Skills exist at `/<code>/<page>/` for every non-English locale (63 languages, which cover 107 locale directories because a language's `-001` and regional locales share one set of files, e.g. `cy-001` and `cy-gb`). The English page (`src/routes/<page>/+page.svelte`) is the source:
  `bin/extract-site-pages` turns it into `src/lib/pages/<page>/en.html`, each language adds `<language>.html` with _identical markup
  structure_ (same tags, `id`s, `href`s and byte-identical `<pre>` code samples; only text and `aria-label`s differ), and
  `bin/generate-locale-pages` writes the thin route files. `bin/check-site-page-translations` enforces structure, code-sample identity,
  that the text is not just English, and that a language is either fully covered (all eight pages) or absent. Internal links inside a
  translated page, the header nav, the footer, the home cards and the link picker all point at the same locale's pages. Only Welsh was
  checked against a term base (TermCymru); the other ten are **machine translations awaiting native-speaker review**.
- **Further pages, per language (2026-10-17).** Beyond the eight, a language may translate any of the pages in
  `lilydesignsystem.github.io/src/lib/extra-pages.json`: the nine per-framework tutorials (`tutorials-angular` … `tutorials-vue`, routed at
  `/<code>/tutorials/<framework>/`), `lily-figma`, `lily-claude-design`, and `news`, `roadmap` and `locales`. Unlike the eight, a language
  need not have them all: `bin/generate-locale-pages` writes a route for each one the language has, `localizeLinks` points a link at the
  translated page only when it exists (otherwise it stays on the English page), and `bin/check-site-page-translations` applies the same
  structure, code-sample and not-English checks wherever one is present. `news`, `roadmap` and `locales` are **intro-only**: the translation
  covers the intro section, and what follows (the rendered NEWS.md and plan.md, and the list of languages from `LocaleList.svelte`) is
  generated at build time — the NEWS.md and plan.md text stays English. Every language has all fourteen. Still English-only everywhere: the 608
  component docs. The English page numbers are copied as written (the tutorials say "45 themes" where the repository now has 57).
- **Labels are endonyms** — each language's own name (`Cymraeg`, `Français`, `العربية`) — except where a language has several
  regional locales: then the label adds the region after a dash (`English - Great Britain`, `Cymraeg - Prydain Fawr`), never an
  abbreviation or parenthetical.
- **`*-gb` locales say "Great Britain", never "United Kingdom".** Wherever a locale-related name matches `*-gb` (`en-gb`, `cy-gb`,
  `gd-gb`, `kw-gb`, `sco-gb`, `en-gb-oxendict`) — the docs site's `locales.tsv` and `locales.ts`, the locale pickers' built-in English
  name tables, examples and docs — the English region wording is "Great Britain" (`English - Great Britain`; the Oxford-spelling
  variant is `English - Great Britain - Oxford`). Where a language has its own name for the region, the label uses it: `Cymraeg - Prydain Fawr`,
  `Gàidhlig - Breatainn Mhòr`, `Kernewek - Breten Veur`; Scots is `Scots - Great Britain`. This rule is for locales only: the `united-kingdom-*`
  component slugs, national identifiers and `united-kingdom-*` theme names are unchanged.
- **Direction and language follow the locale:** `<html lang dir>` is set at prerender time from the locale (`-001` is dropped to the
  bare language tag; `cy-gb` becomes `cy-GB`; `ar-001` and `ur-001` are `rtl`) and kept right across client-side navigation.
- **The home page redirects by browser language, once per session.** On the first visit, `/` reads `navigator.languages` and, for each
  preference in order, tries the tag itself (`cy-GB` or `cy_GB` → `cy-gb`), then language + region (`zh-Hans-CN` → `zh-cn`), then the
  language's `-001` locale (`fr-CA` → `fr-001`; `en-AU`, which has no `en-au` route, → `/en-001/`). Nothing else is guessed
  (`zh-TW` stays on `/`). It runs only in the browser, so the prerendered page and crawlers see the English home page, and only from `/`.
- **Every locale supplies every UI string**, including the picker labels (theme, language, text size, share, search, search field,
  search button). Translations should follow an authoritative term base where one exists: the Welsh strings use _TermCymru_ (Welsh
  Government), the Spanish ones follow the project's terminology note.

## Acceptance criteria

- [ ] No headless component contains a hardcoded user-facing string (label, description, placeholder, error, action verb, or announcement). Two real violations found 2026-09-06: (1) React's `InlineEditForm.tsx` rendered `{children}` _and_ its own hardcoded `<button type="submit">Save</button>`, contradicting its own doc comment and its Svelte/Vue counterparts — **fixed**, in both `@lilydesignsystem/react-headless` and its `lily-design-system-react-next-examples` copy, tests updated to supply the button as a child. (2) `RedAmberGreenRadioGroup`/`RedOrangeYellowGreenBlueRadioGroup` in svelte (canonical), react, and vue hardcode English `<option>` text ("Red"/"Amber"/"Green", "Orange"/"Yellow"/"Blue"), self-documented in their own header comment as "hardcoded; wrap or fork to localize" — **still open**; angular/blazor/nunjucks implement the div/radiogroup composition pattern instead and have no such strings, so fixing this needs a decision on which shape (native `<select>` vs. composed radiogroup) is actually canonical before the 3 affected catalogs can be brought in line — see the related, still-open `headless` topic item on the same div-vs-select disagreement.
- [x] Text-bearing props use the canonical names (`label`, `description`, `placeholder`, `error`, `helpText`, `dismissLabel`, `loadingLabel`, `confirmLabel`, `cancelLabel`) rather than synonyms.
- [x] Locale-aware components accept `locale` / `currencyCode` (etc.) as props and pick no default locale.
- [x] Live-region components bake in `role` / `aria-live` / `aria-atomic` but take announced text and ARIA labels as props.
- [x] Anchors take visible text via `children`; icon-only links take an explicit `label` prop driving `aria-label`.
- [x] No component embeds plural / gender / conditional copy logic.
- [x] No component assumes LTR in its structural HTML; direction is left to the consumer's `dir` + CSS.
- [x] Every docs-site locale directory is `<language>-<region>`, with no bare-language directories (checked by `bin/test`, 2026-10-07).
- [x] The docs site's home page redirects by browser language per the algorithm above (tests: `tests/locale-redirect.spec.ts`).

## Related topics

- [headless](../headless/index.md) — the zero-visual-decision boundary that strings cross via props
- [accessibility](../accessibility/index.md) — accessible names, live regions, and ARIA that text props feed
- [theme](../theme/index.md) — the parallel rule that visual tokens, like strings, live outside the headless layer
- [examples](../examples/index.md) — where concrete demo copy and `Intl.*` formatting are wired up
- [worldwide-audit](worldwide-audit.md) — audit of single-region assumptions against the Worldwide equity rule (2026-10-29)

## Sources

- [lilydesignsystem.github.io/spec/locales-for-global-sharing-with-svelte](../../lilydesignsystem.github.io/spec/locales-for-global-sharing-with-svelte/index.md)
- `lilydesignsystem.github.io/src/lib/locales.ts` (the registry), `src/lib/i18n.ts` with `src/lib/ui/{language}.ts` (the UI strings, English built in, one file per other language, loaded for the page that shows it), `src/lib/locale-redirect.ts` (the matcher)
- [AGENTS/internationalization.md](../../AGENTS/internationalization.md)
- [spec/index.md](../index.md) §4.3 Internationalisation
- [AGENTS/accessibility.md](../../AGENTS/accessibility.md)
- [worldwide-audit.md](worldwide-audit.md)

---

Lily™ and Lily Design System™ are trademarks.
