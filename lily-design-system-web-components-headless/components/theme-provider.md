# ThemeProvider

A container that applies CSS custom properties from a theme object to its children by flattening nested keys into `--theme-*` properties (AGENTS/theme.md). Renders as the canonical `<div>`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element, and `display: contents` (the second documented structural- style exception in this catalog, alongside FloatButton's `position: fixed`) keeps it from affecting layout.

PUBLIC API — ported faithfully from the Svelte canonical (lily-design-system-svelte-headless/components/ThemeProvider/ThemeProvider.svelte): a plain HTML attribute cannot carry a nested object, so the theme is primarily set via the JS property `theme` (a plain object, flattened the same way Svelte's own `flatten()` helper does — nested objects walk recursively, joining keys with "-"; arrays and null/undefined values are left alone / skipped exactly as Svelte's `typeof value === "object" && !Array.isArray(value)` check does). A `theme="…"` attribute is also accepted as a JSON-string fallback for purely-declarative markup (no script) — read once at connect time, and only when the `theme` property was not already set programmatically before the element connected.

- Element: `<lily-theme-provider>`

## Usage

From the Storybook story, `components/theme-provider.stories.ts`.

```html
<lily-theme-provider base="light"><p>Themed content goes here.</p></lily-theme-provider>
```

## Attributes

- `theme` — optional JSON-string fallback for the `theme` property (see above). The property is the primary API.
- `base` — "light" | "dark", default "light". Reflected as data-theme (matching Svelte's `data-theme={base}` exactly — not `data-base`).

## References

- `components/theme-provider/index.md` (canonical contract)
- AGENTS/theme.md (token-flattening contract, `--theme-{path}`, `data-theme`)
- Reuters Graphics Theme component
