## Theme design principle rules

Themes live entirely in the example subprojects' CSS and the optional `ThemeProvider` component. The headless components do not bake colour, spacing, typography, or breakpoints into their markup.

### Reference palette (default examples)

The example apps default to an NHS-aligned palette, one reference among the 74 themes (public-sector systems from several countries plus general-purpose ones); teams can swap any value via CSS custom properties without touching component code.

- primary `#2563eb`
- NHS blue `#005eb8`
- danger `#dc2626`
- warning `#f59e0b`
- success `#16a34a`
- page background `#f9fafb`
- card background `#ffffff`

### Token shape

The theme is exposed as a flat object whose keys flatten into `--theme-{path}` CSS custom properties via the `ThemeProvider` component:

```ts
{
  color: { primary: "#2563eb", danger: "#dc2626", success: "#16a34a" },
  space: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "2rem" },
  font: { body: "system-ui, sans-serif", heading: "system-ui, sans-serif" },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "1rem" },
}
```

Consumer CSS reads `var(--theme-color-primary)`, `var(--theme-space-md)`, etc.

### Design tokens (DTCG 2025.10)

Each reference theme's primitives are sourced from `themes/tokens/{slug}.json`, strict DTCG 2025.10: only the standard `color`, `dimension` (`px` or `rem`) and `number` types. Lily-only data lives under `$extensions["com.lilydesignsystem"]`; a fluid spacing token is a `dimension` whose `$value` is its `rem` floor, with `fluid: {floor, base, grow, ceiling}` in the extension, from which `bin/generate-theme-tokens` emits the `clamp()`. Never add a non-standard `$type`. `themes/tokens/lily.resolver.json` (generated) is the 2025.10 Resolver: one `theme` modifier with a context per theme. Edit the JSON, run `bin/generate-theme-tokens`, then `bin/check-dtcg-tokens`. Details: [spec/theme](../spec/theme/index.md#strict-202510-plan-p16-t6).

### Light / dark / high-contrast

`ThemeProvider` accepts a `base` prop (`"light" | "dark"`) that is reflected as `data-theme` on the wrapper. Consumer CSS targets `[data-theme="light"]` and `[data-theme="dark"]` to swap variables. High-contrast themes are an additional `data-theme` value and are layered the same way.

### Writing systems

A theme defines only its Latin font stack, `--lily-font-body-latin`. The pinned "Writing systems" section in every theme
builds `--lily-font-body` from it plus `--lily-font-script`, the system fonts of the element's language (CJK by language,
Arabic script, Hebrew, the Indic scripts, Thai, Lao, Khmer), re-declared on every `[lang]` element, and sets
`--lily-line-height-body` (1.75 for scripts with tall marks). Never define `--lily-font-body` in a theme; `bin/check-theme`
rule 14 fails it. Details: [spec/theme](../spec/theme/index.md#writing-systems-2026-10-30-tasksmd-p17-t9).

### Brand colour

`--lily-brand` and `--lily-on-brand` are the identity's decorative colour and the text on it, defined once in every theme's
pinned "Brand colour" section and defaulting to the primary pair. Use them for a header band, a rule or a logo background,
never for text or a control's boundary (`bin/check-theme` rule 15 fails it); text and borders use the content pairs. An adopter
with a brand colour that fails 4.5:1 sets both in their own CSS. Details: [visual-identity.md](visual-identity.md).

### Colour pairs

Always pair a fill with its own `-content` (`--color-primary` with `--color-primary-content`); body text is `--color-base-content`
on the three base surfaces. Muted text is `base-content` mixed toward the surface (as `--lily-error-text` does for errors),
never a free colour. Use `primary` for one main action per view. `bin/test` runs `bin/check-theme --contrast --gate`, which
fails when a pair in the `light` or `dark` theme, muted text (`--lily-text-muted` over each base surface) included, is below
4.5:1 (WCAG 1.4.3), its focus ring, field border
(`--lily-border-strong`) or value-bearing fill (`--color-primary` on a base surface) is below 3:1 (WCAG 1.4.11), or a colour
cannot be parsed. Draw a control's boundary with `--lily-border-strong`, never `--lily-border`, which is for dividers. Light and dark must pass; every other theme is the user's choice, so its failures are reported, never gated.
`--suggest` prints the black or white text that would fix a pair. AAA (7:1) is reported, not gated. The link pairs cover
every state a theme can colour (rest, hover, pressed, visited) and, where a theme draws a focused link as text on a fill
(`--lily-focus-text` on `--lily-focus-ring`), that pair too, since the focus rule wins over the others.

### Invalid state

The themes style an invalid input with `:user-invalid` (native: matches only after the user has edited the field and left it, so
a required empty field is not red on load) and `[aria-invalid="true"]` (server-rendered or script-set errors). The headless layer
ships no validation rules; the consumer sets `aria-invalid`, links the error text with `aria-describedby`, and on submit moves
focus to the `error-summary`. `:user-invalid` is Baseline since November 2023, older than the CSS anchor positioning the themes
already require, so no `data-validated` fallback is shipped.

### Error text

`--color-error` is a fill colour, not a text colour. Error _text_ uses `--lily-error-text` (error mixed 22% into
`--color-base-content`), defined by every reference theme. Success _text_ uses `--lily-success-text`, made the same way; reuse that pattern for any
other status-coloured text.

### Focus ring

Every theme draws keyboard focus the same way: `outline: 2px solid var(--lily-focus-ring)` with `outline-offset: 2px` on
`:focus-visible`, and `--lily-focus-ring` defaults to the primary colour. NHS Wales follows DHCW: 3px, no offset, and a
yellow block with a dark bar for buttons and links. Under `forced-colors: active` the ring is `3px solid Highlight`. Never
write the outline shorthand with a colour alone (`outline: var(--lily-focus-ring)`): it resets the style to `none` and
draws nothing. The ring meets WCAG 2.4.7 and the 2px of 2.4.13, and 3:1 against the page (1.4.11), which `bin/test` gates for the light and dark themes with
`bin/check-theme --contrast --gate`. A theme whose primary is too pale mixes the ring toward `--color-base-content`;
a theme bound to an upstream colour that cannot reach it draws a dark inner line, `--lily-focus-ring-inner` (NHS Wales).
`bin/check-theme` rule 16 fails an `outline` given a colour alone, and rule 36 a control whose hook has no ring. A table cell draws its ring inside. Details: [spec/theme](../spec/theme/index.md#focus-ring-contract-2026-11-07-tasksmd-p22-t10).

### State selectors

A theme styles a component's state through the attribute the component renders: `data-type` on `alert`, `badge`, `banner`
and `care-card`, `data-variant` on `status-light`, `data-value` on the RAG parts. `bin/check-theme` rule 17 fails a
`.class[data-*]` selector whose attribute neither the owning Svelte component nor a Svelte helper renders, unless it is
listed with a reason (a theme's own documented variant that the consumer sets, such as NHS Wales `data-tone`).

A state is never shown by colour alone, nor by shape alone. A theme may round or square the corners of a pressed, expanded or
checked control, as Material 3 does, if something plainer shows the state too: a bar, a tick, a border, or the open menu. A
pressed button has a bar along its lower edge in every theme ([spec/theme](../spec/theme/index.md#shape-and-state)).

### Component-scoped variables

The first customization pilot exposes variables on `:where(.button)`, `:where(.alert)`, `:where(.card)`,
`:where(.table)` and `:where(.dialog)`. Each variable defaults to a stable `--lily-*` token and the component rule
consumes it with its old value as a fallback, so related component families and regional density variants are unchanged.
Set a variable on one element or a containing scope; do not fork the whole theme rule. Each component's `AGENTS.md`
Styles section is the authoritative variable list. `bin/check-theme` rule 18 requires every reference theme to declare
and consume the complete pilot contract.

### Forbidden in the headless layer

- Hard-coded hex values, named colours, RGB / HSL literals
- `font-family`, `font-size`, `line-height` declarations
- `padding`, `margin`, `gap`, `width`, `height` literals
- Breakpoint media queries
- Shadow, border-radius, opacity values

These all live in example-app CSS and consume the theme CSS custom properties. The headless components only set ARIA, semantic structure, class hooks, and `data-*` attributes.

### Reference theme stylesheets

The root [themes/](../themes) directory ships 74 standalone theme stylesheets targeting the Lily class hooks — NHS England/Scotland/Wales (patient + practitioner variants), NHS Wales DHCW Light from the DHCW Design System and NHS Wales DHCW Dark from the dark theme of DHCW's roadmaps app, GOV.UK GDS, USWDS, the GC Design System (Canada), SGDS (Singapore), the Digital Agency (Japan), gov.br (Brazil), ECL (European Commission), AgDS (Australia), the Australian Health, Queensland and NSW design systems, Designers Italia (Italy), AEGOV (United Arab Emirates), Poncho (Argentina), the UNDP Design System (United Nations), Adobe Spectrum, Mozilla Protocol, Ant Design, Atlassian, Excel, Fluent, GitHub Primer, IBM Carbon, Linear, Notion, Salesforce, SAP Fiori, Vercel, and general-purpose light/dark themes. Every rule is in a cascade layer (`lily`, or `lily-shared` for the shared sections that must beat it; `bin/check-theme` rule 2), so unlayered consumer CSS and any later layer win. The `theme-picker` helper (see [helpers.md](helpers.md)) loads them at runtime by swapping a managed `<link>` href and setting `data-theme` on the document root. Each theme's tokens sit in two cascade layers, `lily-theme-default` (`:where(:root)`) and `lily-theme-selected` (`:where(:root[data-theme="{slug}"])`), so with several themes loaded the one `data-theme` names wins whatever their order, and the old theme stays while a new one loads; `bin/generate-theme-tokens` writes them and `bin/check-theme` rule 4 pins them (P85-T1).

The component rules of most themes (all but six) come from `themes/shared/components.css` through `bin/generate-theme-bodies`: edit that
file, never the rules in a generated theme, and make the same change in the six standalone themes named in
`themes/shared/themes.json`. The package also ships them once as `components.css` with a small `{theme}/theme.css` each
([spec/theme](../spec/theme/index.md#one-component-sheet-small-themes-decided-2026-12-30-tasksmd-p22-t13)).

### Group fieldsets

`radio-group` and `checkbox-group` are semantic `<fieldset>` elements, but a
reference theme resets their user-agent `border`, `margin`, `padding` and
intrinsic minimum width. The dedicated `fieldset` component owns the visible
border and padded grouping cue. This prevents a nested group from drawing a
second browser-dependent box and keeps it shrinkable on narrow pages; semantics
and accessible naming do not depend on a visible border. `bin/check-theme`
pins the reset across all reference themes.
