# Lily beside Tailwind CSS v4

How to use a Lily reference theme and Tailwind CSS v4 in one app, so Tailwind utilities can adjust a Lily component and use
Lily's colours. Lily needs no CSS framework; this is for an app that already has Tailwind, or wants it for layout. Source:
tasks.md P85-T26 and the Roadmaps audit (2026-12-16), whose two apps moved off Tailwind and kept the same decisions in
several places.

Checked 2026-12-16 with Tailwind CSS v4.3.5 and the `light` theme, by compiling the stylesheet below and measuring the
computed styles in Chromium, Firefox and WebKit.

## The stylesheet

```css
/* 1. The order of the layers: Lily after Tailwind's base, before its utilities. */
@layer theme, base, lily, components, utilities;

@import "tailwindcss";

/* 2. The theme inside its own layer. */
@import "@lilydesignsystem/themes/light.css" layer(lily);

/* 3. Lily's tokens as Tailwind colours and radii. */
@theme inline {
  --color-primary: var(--color-primary);
  --color-primary-content: var(--color-primary-content);
  --color-secondary: var(--color-secondary);
  --color-secondary-content: var(--color-secondary-content);
  --color-base-100: var(--color-base-100);
  --color-base-200: var(--color-base-200);
  --color-base-300: var(--color-base-300);
  --color-base-content: var(--color-base-content);
  --color-error: var(--color-error);
  --color-error-content: var(--color-error-content);
  --color-brand: var(--lily-brand);
  --color-on-brand: var(--lily-on-brand);
  --radius-field: var(--radius-field);
  --radius-box: var(--radius-box);
}
```

## Why each part

1. **The layer order.** A layer named later wins over an earlier one, whatever the selectors. Lily comes after `base`,
   so the theme wins over Tailwind's preflight reset, and before `utilities`, so `rounded-none` or `px-8` on a
   Lily component wins over the theme. Declare the order first, before any import.
2. **`layer(lily)` on the import.** Every theme keeps its tokens in the `lily-theme-default` and
   `lily-theme-selected` layers and its component rules in `lily`, but some sections are unlayered, and an unlayered
   rule beats every layered one: imported without `layer(lily)`, the theme's 4px button radius beat `rounded-none` in
   all three browsers. With it, the whole file and its own layers sit inside `lily`, and `data-theme` switching still
   works, because the two token layers keep their order inside it.
3. **`@theme inline`.** Tailwind v4 makes a utility for each `--color-*` and `--radius-*` in `@theme`; `inline` writes
   `var(--color-primary)` into the utility, so `bg-primary` follows the theme and its `data-theme` switch. Lily's
   colour names are already Tailwind's `--color-*` namespace; Tailwind's own copy of each lands in its `theme` layer,
   which comes first, so the theme's value is the one that applies. Map only the tokens you use. Keep the pairs together:
   `bg-primary` with `text-primary-content`, `bg-base-100` with `text-base-content` ([AGENTS/theme.md](../../../AGENTS/theme.md)).
   `--lily-brand` is decoration, never text ([visual-identity](../../../AGENTS/visual-identity.md)).

## `@source`

None is needed for Lily. Its packages hold no Tailwind classes, and Tailwind v4 does not scan `node_modules`. A Tailwind
class you pass to a Lily component (`<Button class="w-full">`) is in your own file, which Tailwind scans already. Add
`@source` only for your own shared package of components outside the app.

## Limits

- **The theme picker.** `theme-picker` swaps a `<link>` at runtime, and a `<link>` cannot be put in a layer, so a theme it
  loads is not in `lily`. Either import every theme you offer with `layer(lily)` and switch with `data-theme` alone, or
  use Tailwind's important modifier (`rounded-none!`) where a utility must beat a picked theme.
- **Focus, contrast and target size stay the theme's.** A utility can remove the focus ring or shrink a target below 24
  pixels; Lily's checks cannot see your utilities, so check the result with the keyboard and at 320px.
- **No `@apply` of Lily classes.** Lily's class hooks are not Tailwind utilities. Style a hook in your own CSS, in a layer
  after `lily`, or add utilities to the element.
