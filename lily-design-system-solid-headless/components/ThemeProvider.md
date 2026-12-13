# ThemeProvider

Applies a theme object to the consumer's content by flattening the object's nested keys into CSS custom properties on a wrapping `<div>`. The wrapper uses display: contents (set inline so consumer doesn't have to opt in) so it doesn't affect layout — the children render in place but inherit the CSS variables.

Nested ThemeProviders override parent variables only for the keys they declare, since CSS custom property inheritance handles the rest.

## Props

- `class` — string, optional. CSS class name.
- `theme` — record, required. Theme object with nested keys; flattened into CSS custom properties named --theme-{path}.
- `base` — "light" | "dark", default "light". Reflected as data-theme.
- `children` — JSX.Element, required. Themed content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.
