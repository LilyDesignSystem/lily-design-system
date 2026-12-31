# Theme

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Themes live entirely in the example subprojects' CSS and the optional `ThemeProvider`; the headless components bake in no colour, spacing, typography, or breakpoints — only ARIA, semantic structure, class hooks, and `data-*` attributes.

## Scope

This topic covers the theming contract: where themes are allowed to live, the default NHS-aligned reference palette, the flat token-object shape and its `--theme-{path}` custom-property projection, light / dark / high-contrast switching via `data-theme`, the list of values forbidden in the headless layer, and the Reuters `--content-width-*` convention.

It explicitly does **not** cover: the example apps' full stylesheets (see [examples](../examples/index.md)), the headless markup rules (see [headless](../headless/index.md)), or accessible colour-contrast targets (see [accessibility](../accessibility/index.md)). No CSS framework dependency (Tailwind, DaisyUI, Bootstrap) is part of any theme.

## Principles and rules

- **Themes live only in example CSS + the optional `ThemeProvider`.** Headless components do not bake colour, spacing, typography, or breakpoints into their markup.
- **Tokens flatten to custom properties.** The theme is a flat object whose keys flatten into `--theme-{path}` CSS custom properties via `ThemeProvider`; consumer CSS reads `var(--theme-color-primary)`, `var(--theme-space-md)`, etc.
- **`base` reflects to `data-theme`.** `ThemeProvider` accepts a `base` prop (`"light" | "dark"`); it is reflected as `data-theme` on the wrapper. High-contrast is an additional `data-theme` value layered the same way.
- **`display: contents` is the only allowed inline style** on `ThemeProvider`, alongside the CSS custom properties it sets as variables — so the provider sets tokens without introducing a layout box.
- **Preference sections (P12-T12, P12-T13).** Every theme also ends with two pinned sections after "Focus not obscured": "Text size and motion preferences" (the seven `data-text-size` steps as percentages of the root font size, 80% to 150%, `normal` 100%; `data-motion="reduce"` shortens animations and transitions to 0.01ms, never removes them, so no information is lost) and "Forced colours and contrast preference" (`@media (forced-colors: active)`: control borders, `Highlight` focus ring, `SelectedItem` for selected states; `@media (prefers-contrast: more)`: heavier borders and focus ring). `bin/check-theme` rule 13 and rule 5 pin them.
- **Focus not obscured.** Every theme ends with the same pinned "Focus not obscured" section (WCAG 2.2 SC 2.4.11): `:where(html) { scroll-padding-block: var(--lily-fixed-bar-block-start, 0px) var(--lily-fixed-bar-block-end, 0px); }`. A fixed bar sets those two custom properties on the root to its height; `bin/check-theme` rule 12 requires the section in any theme that uses `position: fixed|sticky`, and rule 5 pins its text.
- **Headless components only set ARIA, semantic structure, class hooks, and `data-*` attributes** — never literal visual values.
- **Component variables are a narrow customization API.** The reference themes expose token-backed variables on the
  base `button`, `alert`, `card`, `table` and `dialog` classes. They can be set on one element or a containing scope;
  the component docs list the supported names. `bin/check-theme` requires every theme to declare and consume them.
- **Light and dark must pass; the other themes are the user's choice (2026-11-15).** The `light` and `dark` themes are the
  defaults, so they must meet WCAG 2.2 AA: every text pair at least 4.5:1 (SC 1.4.3) and the focus ring at least 3:1 against
  the page (SC 1.4.11, 2.4.13), with every colour parseable. `bin/check-theme --contrast --gate`, in `bin/test`, fails when
  either does not. Since 2026-12-10 (tasks.md P76-T1) the same gate holds two more non-text pairs to 3:1 (SC 1.4.11): the
  field border, `--lily-border-strong`, against the field's fill and the card behind it, and a fill that carries a value or
  a state (`--color-primary` in `progress`, `meter`, a `switch-button` that is on and the selected `segment-group` item)
  against the three base surfaces. `--lily-border-strong` is translucent, so the check composites it over the field's fill
  first, as a browser does. It found the border below 3:1 in 60 of the 65 themes (light was 2.37:1); the shared formula
  went from 40% to 60% of `--color-base-content`, which leaves 5 themes below, reported. 18 themes have a primary fill
  below 3:1 against a base surface, also reported. Since 2026-12-13 (tasks.md P82-T1, from the CresoEdit lessons) it also
  measures muted text: `--lily-text-muted` is `--color-base-content` at 70% over transparent in every theme, so it is
  composited over each of the three base surfaces and held to 4.5:1. Light and dark pass (gated); 15 themes have at least
  one surface below, the lowest `retro` at 3.23:1, reported. A planted 40% in `light` fails the gate. Not checked: the unchecked `checkbox` and `radio` border (drawn by the
  browser from `accent-color`), the `switch-button` thumb (the consumer's) and a track against the page. Every other theme (a public-sector look, a brand, a playful palette) is one a person chooses for
  themselves, so it may have pairs below AA: the check reports them, and `docs/theme-contrast.md` lists them, so the
  person can choose knowingly, but it never fails the build. A theme meant as an accessible default must pass as light
  and dark do. AAA (7:1) is reported, never gated.
  Since 2026-12-13 `bin/check-theme` rule 23 also fails a rule for a field hook (`-input`, `-search`, `-search-field`,
  `-textarea`) that draws its border with the faint `--lily-border` (20%, for cards and dividers): a text field is identified by
  its boundary, so it uses `--lily-border-strong`, the pair the gate measures. It found the data-grid, kanban, Gantt and calendar
  search fields and the markdown and org editor text areas on the faint border in all 65 themes; they now use the strong one.
  Rule 24 gives the switch, progress and meter tracks (the sunken surface, about 1.3:1 against the page) an inset line in
  `--lily-border-strong`, so an off switch or an empty bar has a visible edge. Rule 25 fails a pseudo-element inside `:where()`,
  which never matches: all 65 themes had drawn the dialog backdrops, the `menu-group` rule, the progress and meter colours and
  the reduced-motion rule's `::before` / `::after` part that way, so Chrome painted its own green bars and default backdrop.

## Reference palette (default examples)

The example apps default to the reference palette, which is NHS-aligned (a regional choice: the NHS and USWDS themes are regional standards, not global ones); teams swap any value via CSS custom properties without touching component code.

| Token           | Value     |
| --------------- | --------- |
| primary         | `#2563eb` |
| NHS blue        | `#005eb8` |
| danger          | `#dc2626` |
| warning         | `#f59e0b` |
| success         | `#16a34a` |
| page background | `#f9fafb` |
| card background | `#ffffff` |

## Token shape

The theme is exposed as a flat object; keys flatten into `--theme-{path}` custom properties.

```ts
{
  color: { primary: "#2563eb", danger: "#dc2626", success: "#16a34a" },
  space: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "2rem" },
  font: { body: "system-ui, sans-serif", heading: "system-ui, sans-serif" },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "1rem" },
}
```

| Object path     | CSS custom property     |
| --------------- | ----------------------- |
| `color.primary` | `--theme-color-primary` |
| `space.md`      | `--theme-space-md`      |
| `font.body`     | `--theme-font-body`     |
| `radius.lg`     | `--theme-radius-lg`     |

Consumer CSS reads these:

```css
.button {
  background: var(--theme-color-primary);
  padding: var(--theme-space-md);
}
```

## Light / dark / high-contrast

`base` is reflected as `data-theme` on the wrapper; consumer CSS swaps variables per value. High-contrast is an additional `data-theme` value, layered the same way.

```css
[data-theme="light"] {
  --theme-color-primary: #2563eb;
  --theme-bg: #f9fafb;
}
[data-theme="dark"] {
  --theme-color-primary: #60a5fa;
  --theme-bg: #111827;
}
[data-theme="high-contrast"] {
  --theme-color-primary: #0000ff;
  --theme-bg: #ffffff;
}
```

```tsx
// display: contents is the only inline style; tokens set as CSS variables.
<ThemeProvider
  base="dark"
  theme={theme}
>
  {children}
</ThemeProvider>
```

## Reference theme stylesheets (`themes/`)

The root [`themes/`](../../themes/) directory ships 65 ready-to-use theme stylesheets that target the Lily™ class hooks directly. They cover public-sector reference designs (NHS England, NHS Scotland, and NHS Wales — each with `-for-patients` and `-for-practitioners` variants — GOV.UK GDS as `united-kingdom-government-digital-service`, USWDS as `united-states-web-design-system`), vendor-inspired palettes (`adobe-spectrum`, `mozilla-protocol`), and general-purpose themes (`light`, `dark`, `nord`, `dracula`, `wireframe`, and others).

- Each file is standalone: link one stylesheet, get one complete theme.
- Selectors use `:where(...)` so consumer overrides always win on specificity.
- The [`theme-select` helper](../helpers/index.md) loads these at runtime by swapping a managed `<link>` href and setting `data-theme` on the document root.
- `radio-group` and `checkbox-group` keep their `<fieldset>` semantics while
  resetting the browser-default border, margin, padding and intrinsic minimum
  width. The separate `fieldset` component supplies a visible bordered group;
  this avoids double boxes and narrow-layout overflow when a choice group is
  composed inside it (tasks.md P10-T14, decided 2026-11-19).

### Component-scoped variable pilot (2026-11-19, P22-T1)

Five base components expose a small variable surface while preserving the zero-specificity `:where(...)` rules and all
regional theme variants:

| Component | Variables                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| button    | `--lily-button-background`, `--lily-button-color`, `--lily-button-border-radius`                               |
| alert     | `--lily-alert-color`, `--lily-alert-border-color`, `--lily-alert-border-radius`                                |
| card      | `--lily-card-background`, `--lily-card-color`, `--lily-card-border-color`, `--lily-card-border-radius`         |
| table     | `--lily-table-background`, `--lily-table-color`, `--lily-table-header-background`                              |
| dialog    | `--lily-dialog-background`, `--lily-dialog-color`, `--lily-dialog-border-color`, `--lily-dialog-border-radius` |

Defaults are the existing `--lily-*` surface, text, border, radius and brand tokens. Variables are declared only on the
base class, so a `.card` customization does not silently restyle `.feature-card`; table variables deliberately inherit
to its header. The component documents give the default for each name.

## First paint

To apply the stored or system theme before first paint on a static page, use the head snippet in [theme-picker](../theme-picker/index.md#no-flash-head-snippet-added-2026-11-02-p22-t2).

## Picker popups

The reference themes place every picker popup (`.{theme,locale,text-size,motion,share}-picker-list`,
`.search-picker-panel`) with CSS anchor positioning inside `@supports (position-area: block-end)`: `position: fixed`,
anchored to the picker root (`anchor-name: --lily-{picker}`), `position-area: block-end span-inline-end`,
`position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline`, and a width of `max-content` capped at
`100vw - 1rem`. Fixed positioning is deliberate: fallbacks are checked against the containing block, so only the
viewport makes them react to the window edge. A popup that is wider than the space beside its button otherwise runs off
the window and focusing it scrolls the page sideways. Do not use `min-width: max-content` here: it beats `max-width`,
and `min()` does not accept intrinsic keywords. Regression test: the docs site's `tests/header-popups.spec.ts`.

## Error text (`--lily-error-text`)

`--color-error` is a **fill** colour (a badge, a border, a tint), not a text colour: used as text it failed WCAG
contrast in 26 of the 45 themes (2.35–4.4:1 on the error-tinted callout). Every theme therefore defines
`--lily-error-text` — the error colour mixed 22% into the theme's own `--color-base-content` — and uses it for error
_text_: `.error-message`, a failed `.validation-list-item` and the `.dont-list-item` marker. It deliberately mixes
`--color-base-content`, not `--lily-text`, so a host page that overrides `--lily-text` (the docs site does) cannot
break it. Verified by switching all 45 themes on `/components/error-message/` under axe (0 failures). Any new
status-coloured text should follow the same pattern rather than reuse a fill token.

`--lily-success-text` (2026-12-18, tasks.md P96-T71) is the same for success: the fill used as text was 1.96:1 in `light`. It
colours a passed `.validation-list-item` and the ticks of `check-list` and `do-list`.

## Ranked buttons (2026-12-18, tasks.md P96-T71)

Every theme draws three ranks on a button: primary by default, `data-variant="secondary"` (the page's surface, its text
colour and a strong border) and `data-variant="warning"` for an action that destroys something (the error pair). The four
NHS Wales themes keep DHCW's own looks for them, with `exceptional` and `full` besides. A pressed button
(`aria-pressed="true"`) keeps the pressed look whatever its rank. `browser-tests/button-variants-themed.browser.ts` checks them
in all 74 themes.

## Design-token source (DTCG)

Each theme's design primitives — the `--color-*`, `--radius-*`,
`--size-*`, `--border`, `--depth`, `--noise` block it declares on
`:root` / `:root[data-theme="{slug}"]` — are sourced from a Design
Tokens Community Group format file (DTCG 2025.10) under
[`themes/tokens/{slug}.json`](../../themes/tokens/): structured
`$type`/`$value` entries (oklch and srgb color objects, dimension
objects), with each token's documentation carried as `$description`.

[`bin/generate-theme-tokens`](../../bin/generate-theme-tokens) is the
bridge: it regenerates every theme's token block from its JSON in one
canonical emission format, and `--check` (run by `bin/test`) fails on
any drift between the two — the CSS block is generated output, so edit
the JSON. `--extract` exists for bootstrapping/backfill. Only the
primitives are token-sourced; the derived `--lily-*` layer
(`var()`/`color-mix()` over these) and the component body remain CSS,
because they are shared logic rather than per-theme data. The `lily-figma` page
(plan P5-T5) describes how to try these files in a design tool. Imports
into Figma through Tokens Studio and into Penpot remain untested.

### Strict 2025.10 (plan P16-T6)

The token files use only standard 2025.10 types: `color` (oklch and
srgb objects, srgb carrying a `hex` fallback), `dimension`
(`{value, unit}`, unit `px` or `rem`) and `number`. Anything Lily
needs beyond the standard goes under the reverse-domain
`$extensions["com.lilydesignsystem"]` key, which strict tools ignore:

- at the root, `colorScheme` (`light` or `dark`) and `order` (the CSS
  declaration order the generator emits);
- on a fluid spacing token (`--space-fluid-gutter`,
  `--space-fluid-section`), `fluid: {floor, base, grow, ceiling}`. The
  token itself is a standard `dimension` whose `$value` is the `rem`
  floor, so a strict tool reads a usable fixed size; the generator reads
  the extension and emits `clamp(floor, base + grow, ceiling)`. These
  were a non-standard `$type: "fluidDimension"` until 2026-10-29; the
  move changed no byte of the generated CSS.

[`themes/tokens/lily.resolver.json`](../../themes/tokens/lily.resolver.json)
is a 2025.10 Resolver document, written by the same generator. Each
theme file is a complete token set, so the 65 themes are the contexts
of one `theme` modifier (input `{"theme": "<slug>"}`, default `light`)
rather than layered sets; the patient and practitioner pairs and each
theme's light or dark scheme are listed under the modifier's
`$extensions`. Restructuring the files into a shared base plus per-theme
deltas would let sets do real work, and is not done.

[`bin/check-dtcg-tokens`](../../bin/check-dtcg-tokens) (in `bin/test`)
is a dependency-free validator of the 2025.10 rules for those types:
known `$` keys only, names without `{ } .`, colour spaces and component
ranges, dimension units, aliases that resolve with matching types,
reverse-domain `$extensions` keys, Lily's own extension shape, and the
Resolver's structure and references. On 2026-10-29, Terrazzo
(`@terrazzo/parser` 2.10.0) loaded the theme files available at the time
and the resolver without errors or warnings. Style Dictionary 5.7.1
(`usesDtcg`) formatted those files without warnings and emitted `1rem`
for the fluid tokens where it previously emitted `[object Object]`.
Both tools accepted the old `fluidDimension` type, so the in-repo check
is stricter.

## Dark / high-contrast coverage matrix (audited 2026-08-27)

Computed from `color-scheme` declarations across the 45 `themes/*.css`
that existed on 2026-08-27 (plan P3-T8). `bin/check-theme` guards the
structural contracts; this matrix records scheme coverage and the
deliberate exclusions.

| Family                                                  | Light | Dark                                                                                                               | High-contrast |
| ------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ | ------------- |
| General-purpose (34 themes)                             | 20    | 14 — abyss, aqua, black, business, coffee, dark, dim, dracula, forest, halloween, luxury, night, sunset, synthwave | none          |
| NHS England / Scotland / Wales (6)                      | 6     | 0                                                                                                                  | none          |
| GOV.UK GDS, USWDS, Adobe Spectrum, Mozilla Protocol (4) | 4     | 0                                                                                                                  | none          |
| `light` / `dark` canonical pair                         | 1     | 1                                                                                                                  | —             |

Added 2026-10-16 (65 themes in all): eleven design-system references —
Ant Design, Atlassian, Excel, Fluent, GitHub Primer, IBM Carbon, Notion,
Salesforce, SAP Fiori and Vercel (all light), and Linear (dark, the one
upstream whose own visual language is dark-first) — and `cappuccino`, a
Lily original in the coffee family (light). Every text pair in them
reaches at least AA (4.5:1); where a brand colour could not carry text at
that ratio its fill was moved along lightness, and the move is recorded
in that theme's own spec (`lily-design-system-themes/spec/themes/{slug}/`).
Totals: 65 themes, 42 light and 15 dark.

**Deliberate exclusions.**

- The reference families ship light-only because their upstreams'
  published visual languages are light-first; inventing a "dark NHS"
  would be design speculation presented as reference, which is exactly
  what these themes exist not to do. If an upstream publishes a dark
  mode, its theme gains one — that is what each theme's
  `Upstream tracked:` provenance line exists to trigger.
- **No dedicated high-contrast theme ships yet.** This is a recorded
  gap, not an oversight: `black` and `wireframe` are the nearest
  starting points, but a real high-contrast theme should be built
  against WCAG 1.4.6 (contrast enhanced) deliberately, not relabeled
  from an aesthetic theme. Candidate future work; consumers needing
  one today should follow the `ThemeProvider` guidance above (a
  high-contrast `data-theme` value layered like light/dark).

## NHS England and Scotland on nhsuk-frontend 10 (2026-10-29, plan P18-T7)

The four NHS England and NHS Scotland themes were re-baselined from
nhsuk-frontend 9.x to 10.7.1. The 10.7.1 and 9.6.4 packages' Sass settings
(colour palette and applied colours, globals, spacing, typography,
breakpoints) were diffed and read against the CHANGELOG for 10.0.0 to 10.7.0.

- One token changed: `--color-success` moved from NHS Identity green
  `#009639` to `#007F3B`, which is `$nhsuk-success-colour` (new in v10).
  The old value gave white content 4.37:1, below AA. The new value gives
  5.19:1.
- These are unchanged from 9.x: spacing points, breakpoints,
  `$nhsuk-border-radius` (4px), and the focus colours (`#FFEB3B` and
  `#212B32`). Type scale point 24 was removed, and no token used it. In
  10.7.0 `purple` and `dark-pink` (the link hover colour) changed, but no
  Lily token maps either of them.
- NHS Scotland publishes no frontend package of its own, so its themes take
  nhsuk-frontend plus a Scottish palette. That palette is kept as it was.
- Each theme's `Upstream tracked:` line and `themes/references.tsv` now
  record 10.7.1.

## Writing systems (2026-10-30, tasks.md P17-T9)

Every theme ends with a pinned "Writing systems" section (`bin/check-theme` rules 5 and 14). A theme names only its
Latin stack, `--lily-font-body-latin`; the section builds `--lily-font-body` as
`var(--lily-font-script,) var(--lily-font-body-latin)` and re-declares it on every `[lang]` element, so the stack is
right for a `<p lang="ja">` inside an English page and resets for a `<span lang="en">` inside that.
`--lily-font-script` carries each script's system fonts (Windows, Apple, then Noto) for Chinese (Simplified,
Traditional, Hong Kong and Cantonese), Japanese, Korean, Arabic script (Urdu in Nastaliq first), Hebrew, Devanagari,
Bengali, Gujarati, Gurmukhi, Kannada, Tamil, Telugu, Thai, Lao and Khmer. Han is shared, so the language, not the
script, picks the font. `--lily-line-height-body` is 1.5, and 1.75 for the scripts with tall marks (Arabic script,
the Indic scripts, Thai, Lao, Khmer). Checked in Chromium and WebKit: computed `font-family` and `line-height` for
`en`, `ja`, nested `en` in `ja`, `zh-CN`, `zh-TW`, `zh-HK`, `ur`, `th` and `cy` (which keeps the Latin stack).

To change a theme's font, set `--lily-font-body-latin`; to change a script's, set `--lily-font-script` under that
language. An app's body text should use `var(--lily-font-body)` and `var(--lily-line-height-body)`.

## Public-sector design systems beyond the UK and US: adopt or decline (2026-10-30, P17-T9)

The 65 themes include public-sector looks from the UK (7) and the US (1) only (worldwide audit, finding 10). A theme
takes colours, spacing and type scale from a system's published guidance; it never copies its logo, crest, coat of
arms or a restricted typeface, and never claims to be the system. Licences were read from each system's own
repository on 2026-10-30.

| System                                                    | Country / body      | Licence (source)                                                                                                   | Decision                                                                                               |
| --------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| GC Design System                                          | Canada              | MIT (`cds-snc/gcds-components`)                                                                                    | Adopt                                                                                                  |
| Singapore Government Design System (SGDS)                 | Singapore           | MIT (`GovTechSG/sgds`)                                                                                             | Adopt                                                                                                  |
| Digital Agency design system (デジタル庁デザインシステム) | Japan               | MIT (`digital-go-jp/design-system-example-components-react`; `@digital-go-jp/design-tokens` on npm)                | Adopt                                                                                                  |
| Padrão Digital de Governo (gov.br DS)                     | Brazil              | MIT (`gitlab.com/govbr-ds/bibliotecas/javascript/govbr-ds-core`; `@govbr-ds/core` on npm)                          | Adopt                                                                                                  |
| Europa Component Library (ECL)                            | European Commission | EUPL-1.1 (`ec-europa/europa-component-library`)                                                                    | Adopt, from the published guidance only: EUPL is copyleft, so copy no ECL code into a Lily theme       |
| Agriculture Design System (AgDS)                          | Australia           | MIT (`agriculturegovau/agds-next`)                                                                                 | Adopt, named as the Department of Agriculture's; Australia's whole-of-government system closed in 2020 |
| Système de Design de l'État (DSFR)                        | France              | Etalab Licence Ouverte 2.0, but its terms bar use outside the French administration and outside `.gouv.fr` domains | Decline                                                                                                |
| UX4G                                                      | India               | None published (`ux4g/ux4g-design-system-v1` has no licence file; last pushed 2023-08-18)                          | Defer until a licence is published                                                                     |

The dated record of each public-sector theme's identity changes (created, re-baselined) is [`themes/identity-changes.tsv`](../../themes/identity-changes.tsv); `bin/check-theme-references` validates and prints it ([visual-identity](../visual-identity/index.md), P21-T8).

The six adopted themes were built 2026-10-31 (tasks.md P17-T9a): `canada-government-of-canada-design-system`, `singapore-government-design-system`, `japan-digital-agency-design-system`, `brazil-padrao-digital-de-governo`, `european-union-europa-component-library` and `australia-agriculture-design-system`, from each system's published tokens (ECL: colour values only, no code, because EUPL is copyleft). Provenance rows are in `themes/references.tsv`.

### Candidates read 2026-11-03 (P23-T12)

From the [design system survey](../lessons/design-system-survey/index.md). Licences are as read from each repository or npm
listing that day. Regions still without a public-sector theme include the Arab world, Africa, Spanish-speaking Latin
America, the Nordics and South Asia. These are recommendations, not yet maintainer decisions.

| System            | Country / body   | Licence (source)                                                    | Recommendation                                                                          |
| ----------------- | ---------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| UAE Design System | UAE, TDRA        | MIT (`TDRA-ae/aegov-dls`)                                           | Adopt first, after verifying RTL support; tokens only, not its Tailwind base            |
| Designsystemet    | Norway, Digdir   | MIT (`digdir/designsystemet`)                                       | Adopt second                                                                            |
| Aksel             | Norway, NAV      | MIT (`navikt/aksel`)                                                | Defer: one agency's look, and Designsystemet serves Norway more broadly                 |
| Suomi.fi          | Finland, DVV     | MIT on npm; GitHub cannot identify the repository's licence         | Defer until the licence file is read                                                    |
| NL Design System  | Netherlands      | EUPL-1.2 (`nl-design-system/candidate`)                             | Decline a theme: it is an architecture for many organisations' identities, not one look |
| KoliBri           | Germany, ITZBund | EUPL-1.2 (`public-ui/kolibri`)                                      | Decline a theme: its components are design-independent; ideas only                      |
| Kit UI (GOV.CO)   | Colombia, MinTIC | Not read (`govco-collection-webcomponents` on npm)                  | Defer until a licence is read; it would be the first Spanish-speaking system            |
| UX4G              | India            | Still none on `ux4g/ux4g-design-system-v1` (last pushed 2023-08-18) | Defer, as before; the site's v3 was not read                                            |
| Diia              | Ukraine          | No open UI design system found                                      | None to adopt                                                                           |

No open government UI system was found for Nigeria, Kenya, South Africa or Rwanda, in English searches only. That is a
gap in the evidence, not a finding that none exists.

### Seven themes added 2026-12-17 (P95-T1)

From [lessons/international-government-design-systems](../lessons/international-government-design-systems/index.md) and
[lessons/united-nations](../lessons/united-nations/index.md): `australia-health-design-system` (GPL-3.0 upstream, so colour
values only, as for ECL), `australia-queensland-government-design-system`, `australia-new-south-wales-design-system`,
`italy-designers-italia`, `united-arab-emirates-aegov-design-system` (the 2026-11-03 recommendation), `argentina-poncho`
(the first Spanish-speaking public-sector theme) and `united-nations` (from the UNDP Design System). New Zealand is deferred
(alpha, no published palette); DSFR and NL Design System stay declined. 74 themes in all.

## Focus ring contract (2026-11-07, tasks.md P22-T10)

| Part         | Value                                                                                                                                                                                       | WCAG                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| When         | `:focus-visible`, on every interactive class hook and `<summary>` (one shared rule per theme)                                                                                               | 2.4.7 Focus Visible                                     |
| Width        | 2px solid; 3px in the NHS Wales themes                                                                                                                                                      | 2.4.13 Focus Appearance (AAA): at least a 2px perimeter |
| Offset       | 2px outside the control; 0 in NHS Wales, which reads a flush ring as the control lit; -2px inside a list where an outer ring would be clipped (file-tree items, a picker's keyboard cursor) | 2.4.13                                                  |
| Colour       | `--lily-focus-ring`, the primary colour by default; NHS Wales yellow `oklch(93% 0.18 102)` with `--lily-focus-text` for the block it fills                                                  | 1.4.11 Non-text Contrast: 3:1 against the page          |
| Fallback     | `@media (forced-colors: active)`: `outline: 3px solid Highlight`, offset 2px                                                                                                                | 1.4.11, in Windows High Contrast                        |
| Not obscured | `--lily-fixed-bar-block-start` / `-end` become `scroll-padding-block`                                                                                                                       | 2.4.11 Focus Not Obscured                               |

The rule must name a style: `outline: var(--lily-focus-ring)` alone resets `outline-style` to `none`. Every theme wrote it that
way for file-tree items and a picker's keyboard cursor, so neither had a ring; it is now `2px solid`, and the Nunjucks app's
`e2e/focus-visible.spec.ts` focuses a file-tree item under each of the 65 themes alone, and a picker's cursor in the app, and
fails on a missing or thinner outline.

`bin/check-theme --contrast --gate`, in `bin/test`, fails when the ring is below 3:1 against `--color-base-100` or
`--color-base-200`, or when the theme's `--lily-focus-ring-inner` is, if it has one. When the gate arrived (2026-11-08, P22-T10a),
27 of 126 pairs missed it, in 14 themes, and each was fixed. In the 12 general-purpose themes (`acid`, `black`, `bumblebee`,
`business`, `cmyk`, `cupcake`, `cyberpunk`, `emerald`, `garden`, `pastel`, `retro`, `wireframe`), the primary, which the ring
takes, was too close to the page. The ring is now the primary mixed toward `--color-base-content`, keeping as much primary as
still reaches 3:1, from 45% (`retro`) to 90% (`acid`, `garden`). The two NHS Wales themes keep DHCW's yellow ring, 1.2:1 on
white, and draw a 2px dark line inside it, `box-shadow: inset 0 0 0 2px var(--lily-focus-ring-inner)`, as GOV.UK draws a focused
input; the dark line carries the contrast, and buttons and links keep DHCW's yellow block. `bin/check-theme` rule 16 fails an
`outline` given a colour alone, and the Nunjucks app's `e2e/focus-visible.spec.ts` focuses an input under each theme and
checks the ring, and the inner line where a theme has one.

### Every control, and a ring that is never cut off (2026-12-31, tasks.md P90-T3)

Measured over the 674 demos and the SvelteKit app's pages: about 90 hooks whose names end in no known family, such as
`segment-group-item`, `call-to-action`, `sortable-list-item-up` and the colour picker's fields, had only the browser's own ring, and
the table sort buttons had a ring in the accent colour, which no contrast check covers. The rule now names them all, and
`bin/check-theme` rule 36 reads the Svelte sources and fails a link, button or field whose class the rule does not match. Safari
matches `:focus` but not `:focus-visible` on a date or time field, so those fields take the ring on `:focus`.

Where the ring goes:

- **Outside** the control everywhere, also in a joined set, whose focused button is raised above its neighbours. A control's fill may be
  the ring's own colour, so a ring inside it could vanish.
- **Inside** a table cell (3px, offset -3px), because a cell is flush with the edge of the grid that scrolls it. On the selected date it
  takes the cell's text colour. File-tree items and a picker's keyboard cursor were already inside.
- **Room** in a box that clips: the data grid, board, Gantt chart and calendar have 0.25rem of padding, and so has a scroller, scroll
  area, carousel or resizable box with a control as its direct child.

`browser-tests/focus-ring-themed.browser.ts` checks the demos, the cells and the toolbar in three engines. An adopter's own plain
elements keep the browser's ring.

## Link colour and hero content (2026-11-21, tasks.md P42-T2 to P42-T4)

Found by two consumers of the International Patient Summary projects (`spec/lessons/international-patient-summary`, items 6 to 8):

- **`--lily-link`** is the colour for a link in the adopter's own CSS (`a { color: var(--lily-link) }`). `--color-primary` is a fill, and
  in `bumblebee` (yellow) or `acid` (pink) it is unreadable as text on the page. The token is the primary mixed 20 percent into
  `--color-base-content` (`color-mix(in oklch, …)`), in a shared "Link colour" section identical in all 65 themes. At 20 percent every
  theme reaches 4.5:1 on `--color-base-100` and `--color-base-200` (the lowest is 4.69:1). `bin/check-theme --contrast` reports both
  pairs, and the gate holds them for the `light` and `dark` themes. Because the colour is then close to the text colour, a link keeps
  its underline (WCAG 1.4.1).
- **`.hero` content** (shared "Hero content" section): a link or heading inside `.hero` takes `color: inherit` (links stay underlined),
  so it is the banner's text colour on the banner's fill, a pair the gate already checks; and a direct child with a `max-inline-size` is
  centred with `margin-inline: auto`. Both are in `:where()`, so an adopter's own rule wins.

## Forbidden in the headless layer

None of the following may appear in headless markup; they live in example CSS and consume the theme custom properties.

| Forbidden value                               | Lives instead in                 |
| --------------------------------------------- | -------------------------------- |
| Hardcoded hex / named colours / RGB / HSL     | `--theme-color-*`                |
| `font-family`, `font-size`, `line-height`     | `--theme-font-*` + example CSS   |
| `padding`, `margin`, `gap`, `width`, `height` | `--theme-space-*` + example CSS  |
| Breakpoint media queries                      | example CSS                      |
| Shadow, border-radius, opacity values         | `--theme-radius-*` + example CSS |

## Reuters content-width convention

Editorial / scrollytelling primitives use CSS custom properties for column widths: `article-layout` declares `--content-width-*` and `content-block` reads them. The consumer owns the values.

```css
.article-layout {
  --content-width-narrower: 330px;
  --content-width-narrow: 510px;
  --content-width-normal: 660px;
  --content-width-wide: 930px;
  --content-width-wider: 1200px;
}

.content-block {
  max-width: var(--content-width-normal);
  margin-inline: auto;
}
.content-block[data-width="wide"] {
  max-width: var(--content-width-wide);
}
.content-block[data-width="wider"] {
  max-width: var(--content-width-wider);
}
```

## Timing scale (2026-11-23, P46-T8)

Every theme carries a shared "Timing scale" section (pinned verbatim by `bin/check-theme`): `--lily-duration-fast` (100ms),
`--lily-duration-base` (200ms) and `--lily-duration-slow` (400ms), and one easing per purpose, `--lily-ease-state` (a state
change), `--lily-ease-emphasis` and `--lily-ease-reveal`. Timing works like a type scale: pick the step by the distance an
element travels. All three durations are `0s` under `prefers-reduced-motion: reduce` and `data-motion="reduce"`, so a transition
that reads them is instant for those users. DTCG `duration` is not in Lily's strict 2025.10 subset, so the tokens live in the
theme CSS until it is. See [lessons/smashing-magazine-design-systems](../lessons/smashing-magazine-design-systems/index.md).

### Component motion (2026-12-17, tasks.md P96-T7)

A shared "Component motion" section builds one duration per kind of component transition on the scale:
`--lily-duration-disclosure` and `--lily-duration-dialog` (the base step) and `--lily-duration-loading` (0.8s, one spinner
turn; a skeleton's shimmer is 1.75 turns). An opened `<dialog>` and a `<details>` panel (`::details-content`) fade in, opacity
only; closing is immediate. Under `prefers-reduced-motion: reduce` and `data-motion="reduce"` all three are `0s`, and a fade
already running is cancelled with `transition-property: none`, because a running transition keeps the duration it started
with: the element lands on its final state at once, never an invisible dialog, a half-shown panel or a travelling spinner.
`bin/check-theme` rule 29 keeps both halves; `lily-design-system-svelte-headless/browser-tests/staff-density-motion-themed.browser.ts`
tests every theme in Chromium, Firefox and WebKit, including a preference changed mid-fade. The Roadmaps editor's own
section-to-section move keeps its own geometry and timing; that is the app's.

## Shape and state

Added 2026-12-26 (tasks.md P92-T5), from [Material 3 Expressive](../lessons/google-material-3-expressive/index.md), which morphs a
control's corners as its state changes.

A theme may change `border-radius` on `[aria-pressed="true"]`, `[aria-expanded="true"]` or `[aria-checked="true"]` (`:checked`
on a native radio or checkbox, which has no `aria-checked`). Three conditions:

- **Something plainer shows the state too**: a bar, a tick, a border, a heavier weight, or the menu that opened. A few pixels of
  corner are easy to miss, and a fill alone is colour alone (WCAG 1.4.1) unless the two fills are 3:1 apart.
- **The attribute carries the state**, never a class. The component sets it, so a screen reader hears what the corners show.
- **The change is timed with `--lily-duration-fast`** and `--lily-ease-state`, so it is instant under reduced motion.

```css
.split-button-menu-trigger {
  border-radius: var(--lily-radius-sm);
  transition: border-radius var(--lily-duration-fast) var(--lily-ease-state);
}
.split-button-menu-trigger[aria-expanded="true"] {
  border-radius: var(--lily-radius-lg);
}
```

Material's names, in Lily's: a connected button group that makes one choice is `segment-group` (`aria-checked`), and one whose
buttons are pressed each on its own is a `button-group` of `aria-pressed` buttons; a split button's open state is `aria-expanded`
on its trigger, not checked or pressed.

Checking the themes against this found a lone pressed button (`aria-pressed`, outside a joined set) shown by its fill alone, and in
15 of the 74 themes under 3:1 from an unpressed one (1.16:1 in `retro`). The shared "Joined buttons" section now gives every
pressed button the bar a joined set has. `browser-tests/pressed-button-themed.browser.ts` checks it in every theme, in Chromium,
Firefox and WebKit.

## Acceptance criteria

- [x] No headless component contains a hardcoded hex / named colour / RGB / HSL literal.
- [x] No headless component declares `font-family`, `font-size`, `line-height`, `padding`, `margin`, `gap`, `width`, `height`, breakpoint media queries, or shadow / border-radius / opacity literals.
- [x] Theme tokens are a flat object flattening to `--theme-{path}` custom properties.
- [x] `ThemeProvider` reflects `base` to `data-theme` and uses only `display: contents` plus CSS-variable inline styles.
- [x] Light / dark / high-contrast variants are selected via `data-theme` values, not component logic.
- [x] All 65 themes carry the pinned "Focus not obscured" section (`scroll-padding-block` from `--lily-fixed-bar-block-start` / `-end`).
- [x] All 65 themes carry the pinned "Writing systems" section and define only `--lily-font-body-latin` (`bin/check-theme` rule 14).
- [x] An adopt-or-decline list of non-UK/US public-sector systems, with a licence per system.
- [x] Themes for the six adopted systems (P17-T9a).
- [x] Editorial column widths use the `--content-width-*` convention set by `article-layout` and read by `content-block`.
- [x] `light` and `dark` pass AA text contrast and a 3:1 focus ring, gated in `bin/test`; other themes are reported, not gated.

## One component sheet, small themes (decided 2026-12-30, tasks.md P22-T13)

**Decision (maintainer, 2026-12-30): adopted**, beside the full theme files, which stay.

- **Source.** `themes/shared/components.css` holds the component rules of the 68 themes that share them, and
  `themes/shared/themes.json` names each theme's own focus ring or Latin font stack. `bin/generate-theme-bodies` writes them into
  `themes/{slug}.css`; `bin/test` fails when one differs. A shared rule is edited in seven places, not 74: the source, and
  the six **standalone** themes with rules of their own (four NHS Wales, and NHS England and NHS Scotland for
  practitioners).
- **Same output.** The move left 64 of the 68 files byte-identical. In `united-states-web-design-system`, `valentine`, `winter`
  and `wireframe` the "Upstream tracked" comment moved to the header, where the others have it.
- **Package.** `lily-design-system-themes/sheets.js` builds `components.css` and `{slug}/theme.css`. A theme sets its ring, font
  and link colours through `--lily-theme-focus-ring`, `--lily-theme-font-body-latin` and `--lily-theme-link*`, each always set
  (`initial` when it has none), so a theme inside another never inherits the outer one's.
- **Nested themes.** `theme.css` selects `[data-theme="{slug}"]` on any element. The sheet declares the derived `--lily-*` values
  again there, and gives the section its text colour and background. The full files still apply to the whole page only.
- **Evidence.** All 68 themes on two pages: every computed property of every element equals the full theme's, in Chromium.
  Five themes, two themes side by side, and consumer overrides are in `e2e/theme-sheets.spec.ts` (HTML examples app), in three
  engines. `LILY_ALL_THEMES=1` runs all of them.
- **Not done.** The DHCW pair could share a second sheet, and the example apps still load full files (P90-T1, P93-T1).

## Related topics

- [headless](../headless/index.md) — the zero-CSS boundary themes are kept out of
- [examples](../examples/index.md) — where the full stylesheets and concrete token values live
- [accessibility](../accessibility/index.md) — colour-contrast targets the example themes must meet
- [internationalization](../internationalization/index.md) — the parallel rule keeping strings, like styles, outside the headless layer

## Sources

- [AGENTS/theme.md](../../AGENTS/theme.md)
- [spec/index.md](../index.md) §4.4 Theme, §10.1 Reuters column-width convention
- [AGENTS/examples.md](../../AGENTS/examples.md)

## High-contrast themes (2026-11-23)

`light-high-contrast` ("Light High-Contrast") and `dark-high-contrast` ("Dark High-Contrast") are two original themes for
people who need more contrast than the other 63 give, built to WCAG 2.2 AAA rather than AA: body text is black on white or white on black
(21:1), every `-content` colour on its fill is at least 7:1 (1.4.6), links (`--lily-link`) are at least 7:1 on every base surface,
borders are 2px (`--border: 2px`), corners are 0.25rem and `--depth` is 0, so no information rests on a shadow. Colour pairs
are checked by `bin/check-theme --contrast`, which reports none of their pairs below 7:1, and the site's
`tests/high-contrast-themes.spec.ts` measures the page text and a link at 7:1 through the real picker. They share every
component rule with the other themes: only the token block differs. The picker names come from `DEFAULT_THEME_LABELS`.

## Every rule in a layer (2026-12-31, tasks.md P90-T1)

Every rule of the 74 themes is in one of four cascade layers: `lily-theme-default`, `lily-theme-selected`, `lily` and
`lily-shared`, lowest first. `lily-shared` holds the shared sections that must beat the component rules (reflow guards, target
sizes, density, writing systems, preferences, forced colours, print). They were in no layer, so they beat every layered rule of an
adopter, a Tailwind utility among them. `bin/check-theme` rule 2 fails a rule outside a layer. `preferences.css` stays unlayered,
so a page's own layers do not switch off a person's choice of text size or motion.

Verified by comparing the computed styles of all 674 demos before and after, in four themes with a mouse, on a touch screen and in
forced colours (Chromium): no difference that the change caused. `browser-tests/theme-layers.browser.ts` in the Svelte package
keeps the adopter's side in three engines.

## Class lists and a theme's own link colour (2026-12-15, tasks.md P85-T23)

A theme matches a family of hooks by suffix, such as every class ending in `-input`. `[class$="-input"]` matches the end of
the whole `class` attribute, so it misses `class="search-input layout"`, and the `class="search-input "` a Svelte or React
component renders when no class is passed. Every suffix selector is written
`:is([class$="-input"], [class*="-input "])`, which matches a class token ending in the suffix wherever it sits;
`bin/check-theme` rule 26 fails a bare one.

The shared "Link colour" rule is in `lily-shared`, so it beats anything in the token layers. A theme with a link colour of its own
(the two NHS Wales DHCW themes) sets `--lily-theme-link` there, and the shared rule uses it before the mixed fallback.
`bin/check-theme --contrast` resolves `var(--name, fallback)` the same way.

Found by the Roadmaps team ([spec/lessons/roadmaps-integration](../lessons/roadmaps-integration/index.md), findings 53, 54).

## DHCW colour parity and the DHCW-to-role mapping (2026-12-17, tasks.md P96-T4, P96-T20)

The two NHS Wales DHCW themes promise DHCW's exact colours. Two-digit OKLCH had painted navy `#1b365d` as `#1a355c`
(fixed 2026-12-16, P85-T25), so every colour with a DHCW or roadmaps source is now written as its source hex, in the token
JSON and in the CSS, and cannot drift in conversion. Checking against the published release, not the token descriptions,
found two more: the exceptional button was `#f5bb66` for DHCW's `nhswales-exceptional-button-light` `#f5bb6b` (both themes),
and Light's text on the gold accent painted `#1f1c1b` for the NHS Black `#231f20` it names.

[`themes/dhcw-role-mapping.tsv`](../../themes/dhcw-role-mapping.tsv) is the mapping, one row per token per theme:

- `role`: surface, text, link, control-border, focus, status, header, sidebar, action, decoration, geometry, elevation
  or overlay.
- `kind`: `dhcw-token` (a key in the release's JSON tokens), `dhcw-sass` (a value DHCW publishes only in component Sass),
  `roadmaps` (DHCW's roadmaps app, the source of the Dark palette), `lily-extension` (Lily's own value, with no DHCW
  source; an application can replace it when DHCW publishes a token) or `lily-derived` (a Lily role read from another
  token, such as `--lily-link` and `--lily-border-strong`).
- `pinned`, `source` and `alias_chain`: the release (`dhcw-design-system@1.9.0`, `roadmaps@2ced396`), the file and key,
  and each alias down to the literal, such as `nhsw-colour-input-border > nhswales-secondary-border-colour > #4c6272`.
- `fallback`: what Lily reads when the token is unset, such as `var(--lily-link)` for the link states.
- `value`: the documented value, which the theme must paint exactly.

The five values DHCW publishes only in component Sass have rows with their file and declaration: the dashboard active
colour `#0056b3` and divider, the date picker popup shadow and the timeout modal backdrop, which Lily does not use (their
rows have no Lily token), and the 4px button radius, which is `--radius-field`. `--lily-action-green` `#007f3b` is a Lily
extension: the release has that hex under two keys, but its action link uses neither, so the source is unknown.

[`bin/check-dhcw-role-mapping`](../../bin/check-dhcw-role-mapping) (in `bin/test`, with its bite test) fails when a
colour a DHCW theme declares has no row, paints anything but its documented value, or has a source but is not stored as its
hex, and when a derived role reads a different token. At upgrade time, unpack the release beside the repository
(`npm pack dhcw-design-system@<version>`, then `tar xzf`; never run it) and run
`bin/check-dhcw-role-mapping --upstream <dir>/package`, and `--roadmaps <checkout>` for the Dark sources. It resolves
each key through its aliases and fails when a key is gone, a value changed, or the alias chain changed while the value
did not, which is a role whose source changed. Update the rows, the token JSON and `themes/references.tsv` together.

Found by the Roadmaps team's DHCW tracker (P0 · DHCW foundations; NHS Wales DHCW theme measurements).

## Navigation hooks, shared DHCW structure and two theme defects (2026-12-17, tasks.md P96-T5, P96-T24)

- **Navigation hooks.** A shared "Navigation hooks" section in all 74 themes styles every menu from the roles and states the
  components already render: items (`[role="menuitem"]`, `menuitemcheckbox`, `menuitemradio` inside `[role="menu"]`), the group
  heading (`.menu-group-heading`), the separator (`[role="separator"]` or `<hr>`), an item's icon (an `<svg>`, `<img>` or
  `aria-hidden` child) and the selected mark (a border tick on `aria-checked="true"`, no text for a screen reader to read).
  Focus, hover, expanded, disabled and current states; long Welsh labels wrap. The same section draws a drawer's edge in
  `--lily-border-strong`, 2px, against its backdrop, and widens a Splitter's hit area to 24px (44px under a coarse pointer).
- **Inverse header.** In both DHCW themes a header's navigation links follow `--lily-link` and `--lily-link-visited`, so an
  inverse header colours them at rest, visited, hovered and pressed, and the current page follows `--lily-header-color`; before,
  a visited link kept the browser's purple on the navy band (1.1:1) and the current page the body text colour (1.2:1). Checked
  by screenshot on the staff navy `#1b365d` and public blue `#325083` bands (`browser-tests/inverse-header-visited.browser.ts`):
  Playwright's browsers keep no history, so the test applies the theme's own `:visited` rules to marked links.
- **Shared structure across Light and Dark.** The two DHCW themes open their component layer with a "Colour scheme roles"
  block: success text, a statistic's value, a details summary and the ten tag `{fill, ink}` pairs, turned round in Dark. Every
  rule after it is the same in both (`bin/check-theme` rule 31), so a button, a card or a tag keeps its spacing and geometry
  and the roles switch together. Dark gained the header navigation rule Light had. Pairs are measured on their real surfaces
  (disabled controls on the page and a card, a card in a dialog, every tag) in `browser-tests/dhcw-scheme-pairs.browser.ts`.
- **Tooltip width.** The anchored-popup rule is `box-sizing: border-box`, so `max-width: calc(100vw - 1rem)` counts the
  padding and border and a long tooltip stays inside a 320px viewport.
- **Expander trigger.** A shared "Expander trigger" section draws `.expander-trigger` as a text disclosure: the page's font, no
  fill, the link colour underlined, a 24px target and the theme's focus ring colour.
- **Clinical value floor.** See [responsive](../responsive/index.md#user-chosen-small-text-2026-12-17-tasksmd-p96-t40).

## Right-to-left (2026-12-18, tasks.md P95-T12)

A theme names no fixed side, so a right-to-left page is the mirror of a left-to-right one with no second stylesheet. `bin/check-theme`
rule 34 fails `border-left`, `padding-right`, `margin-left`, a corner such as `border-top-left-radius`, and a four-value `padding`,
`margin`, `border-width` or `border-radius` whose left and right differ. A background has no logical side, so one placed from the
right edge (the arrow of a select) or drawn `to right` (the fill of `slider`) needs a twin rule, the same selector with
`:where(:dir(rtl))`. `browser-tests/rtl-mirror-themed.browser.ts` reads the same markup in both directions in every theme, in Chromium,
Firefox and WebKit, and loads an Arabic page 320px wide in every theme, which may not scroll sideways.

## Split theme entries and the Record Editor stylesheet (2026-12-17, tasks.md P96-T3, P96-T10)

From the Roadmaps tracker ("How to deliver smaller theme imports", "Cost of adopting theme styles", "Record Editor fields",
"Secondary actions in narrow forms"): the full Light and Dark sheets are about 60 kB gzip each, and a sign-in page with a
search field needs a fraction of them.

- **Entries.** `lily-design-system-themes/entries.js` cuts each of the 74 themes, rule by rule, into fifteen entries, in
  one load order: `tokens`, `foundations`, `controls`, `forms`, `typography`, `layout`, `lists`, `navigation`,
  `menus`, `alerts`, `dialogs`, `tables`, `content`, `helpers` and `record-editor`. A rule goes to the entry of
  the hooks it names (a catalog slug's entry, a helper's, or the Record Editor's); a rule naming no hook goes to its theme
  section's entry; a section that is one concern (print, the target-size floors, forced colours, the helper packages) goes
  whole. A rule whose selector list names hooks of several entries is split at its commas, each part in its own entry. The
  package build writes `dist/{theme}/{entry}.css` and `dist/entries.json`; the package exports
  `@lilydesignsystem/themes/{theme}/{entry}.css`. Entries are generated, never edited: change the full theme.
- **Dependencies.** `tokens` needs nothing; `foundations`, `controls`, `typography`, `layout`, `lists`, `tables` and
  `content` need `tokens`; `forms`, `navigation`, `menus`, `alerts` and `dialogs` need `tokens` and `controls`;
  `record-editor` needs `tokens`, `controls` and `forms`; `helpers` needs `tokens`, `controls`, `forms`, `menus`,
  `dialogs` and `tables`. `foundations` (html and body, text size and motion preferences, focus not obscured, overflow
  guards for bare elements, print) is the page-defaults opt-out: leave it out and the page keeps its own. A token an entry
  reads is declared by the entry or one it needs.
- **One cascade order, no duplicated rule.** `@layer reset, lily-theme-default, lily-theme-selected, lily, lily-shared, app,
keyboard;`. The entries keep the full theme's cascade whatever subset loads, in whatever order: each run of consecutive
  rules of one entry is a sub-layer, `lily.{entry}-{n}` for the component rules and `lily-shared.{entry}-{n}` for the
  theme's shared sections, and `tokens` declares every sub-layer in source order. `lily-shared` comes after
  `lily`, as in the full theme. Each rule is in one entry.
- **Both schemes.** Light and Dark, and DHCW Light and Dark, differ only in `tokens`: a page offering both loads both
  `tokens` entries and one copy of the rest. Caveat: DHCW's "Colour scheme roles" block is an unguarded `:where(:root)` rule,
  so with both DHCW `tokens` loaded the second one's tag, statistic and details colours apply under either `data-theme`, as
  they do with both full sheets loaded.
- **Record Editor.** `record-editor` holds the editor's fields, control rows, actions and dialog; the field, label, hint and
  error rules it shares with `field` are in `forms`. Below 40rem DHCW gives a form button without `data-variant` the full
  width; a secondary action beside a field (Today beside a date in `record-editor-control-row`) opts out with
  `data-variant="secondary"`, and `bin/check-theme` rule 33 keeps every such full-width rule exempting `[data-variant]`.
- **Sizes.** `lily-design-system-themes/entry-sizes.tsv` has every theme's entries in bytes, gzip bytes and gzip bytes with
  prerequisites (each file compressed on its own, as a browser fetches it); the package index shows light, dark and the two
  DHCW themes. Entries carry no comments but the theme header. For DHCW Light, `tokens` plus `controls` is about 13 kB gzip against 73 kB
  for the full sheet.
- **Checks.** `bin/check-theme-entries` (in `bin/test`, with its bite test `bin/check-theme-entries.test`) fails on a
  rule lost, changed or in two entries, an entry that does not parse, a token in a later entry, a Record Editor or helper rule
  in `tokens` or `controls`, Light and Dark structure that differs, a stale size table or index block, or a missing
  export; `bin/generate-theme-entries` regenerates the table. `browser-tests/theme-entries.browser.ts` (Svelte, four
  engines) checks that every entry parses with no rule dropped, that `tokens` plus `controls` draws a search field and its
  focus ring as the full theme does, that the entries loaded in order or backwards style a page as the full theme does, and the
  narrow DHCW form at 320px in Welsh.
- **Budget.** `theme-sizes.tsv` records each full `themes/{slug}.css` in bytes and gzip bytes (about 62 kB gzip for most,
  82 kB the largest); `bin/check-theme-sizes` (in `bin/test`) fails a theme whose gzip size rises 5% or more, and by at
  least 1 KB, until the rise is recorded with `--update` (tasks.md P95-T7).

---

Lily™ and Lily Design System™ are trademarks.
