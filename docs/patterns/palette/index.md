# A Lily theme's colours in your own variables

How an app that already has its own colour variables, switched by a class such as `.dark`, can take its colours from a Lily
theme, without adopting the theme's component styles. Source: tasks.md P85-T18, from the Roadmaps integration
([spec/lessons/roadmaps-integration](../../../spec/lessons/roadmaps-integration/index.md), finding 38), whose two apps had copied
the values by hand.

## Load the colours alone

Each theme in `@lilydesignsystem/themes` has a `tokens.css`: its variables and no component rules. The one thing it changes by
itself is `color-scheme`, so native controls and scrollbars follow the chosen scheme. Import one for each scheme you offer, in
any order.

```css
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/tokens.css";
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark/tokens.css";
```

## Map them once

Point your variables at the theme's on `:root`. The names on the left are yours.

```css
/* Stylesheet */
:root {
  --app-page: var(--color-base-100);
  --app-surface: var(--color-base-200);
  --app-text: var(--color-base-content);
  --app-text-muted: var(--lily-text-muted);
  --app-link: var(--lily-link);
  --app-primary: var(--color-primary);
  --app-on-primary: var(--color-primary-content);
  --app-control-border: var(--lily-border-strong);
  --app-error-text: var(--lily-error-text);
  --app-focus: var(--lily-focus-ring);
  --app-focus-inner: var(--lily-focus-ring-inner, transparent);
}
/* End of stylesheet */
```

There is one block, not one for light and one for dark: `var()` follows whichever theme is chosen. Delete the colours you had
copied under `.dark`, or they win and drift.

## Switch both together

A Lily theme is chosen by `data-theme` on the root element. Set it where you already set your class:

```ts
const LIGHT = "united-kingdom-national-health-service-wales-dhcw-design-system";

export function setScheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = dark ? `${LIGHT}-dark` : LIGHT;
}
```

Set both in the server's HTML, or in a small script in the `<head>`, so the first paint is already right. With no
`data-theme`, the last `tokens.css` imported applies.

## Which variable for what

- **A link is `--lily-link`, not `--color-primary`.** Primary is a fill. As text on a dark page it can be too dim to read.
- **Error text is `--lily-error-text`, not `--color-error`,** for the same reason.
- **Keep pairs together.** Text on a primary fill is `--color-primary-content`, in every scheme.
- **A control's edge is `--lily-border-strong`.** `--lily-border` is for dividers, and is too faint for a field.
- **Focus can need two colours.** A yellow ring cannot be seen on a white page, so a theme that has one also sets
  `--lily-focus-ring-inner`, a dark line beside it. Draw both:
  `outline: 3px solid var(--app-focus); box-shadow: inset 0 0 0 2px var(--app-focus-inner);`

## Limits

- **The root only.** A `.dark` class on one panel inside a light page does not switch Lily's variables there.
- **`themes/tokens/*.json` is not this.** Those files are the source for design tools. They hold the base colours, but not the
  ones a theme works out from them, such as the link, muted text and focus colours. Use `tokens.css` in an app.
- **Your own mixes are yours to check.** Lily checks its pairs. It cannot see a colour you make from them.

Checked in Chromium, Firefox and WebKit by `browser-tests/palette-mapping.browser.ts` in the Svelte package: every variable above
follows the switch both ways, in either import order, and in both DHCW schemes text and links reach 4.5:1 (WCAG 1.4.3) and a
control's edge and the focus line 3:1 (1.4.11).
