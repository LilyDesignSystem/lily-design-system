# Lessons from MUI (planned work)

## Summary

A review on 2026-12-16 of [MUI](https://mui.com/) as a whole, read from its repositories through the GitHub API:

| Project                                           | What it is                                                                                            | State (2026-12-16)                                    |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [Material UI](https://github.com/mui/material-ui) | Styled React components implementing Material Design, MIT                                             | v9.6.0; v10 in alpha; about 99,500 stars              |
| [Base UI](https://github.com/mui/base-ui)         | Unstyled, accessible React components, MIT, "from the creators of Radix, Floating UI and Material UI" | v1.9.0; about 11,700 stars                            |
| [MUI X](https://github.com/mui/mui-x)             | Data Grid, date and time pickers, charts; open core (MIT, Pro, Premium)                               | active; [data-grid lessons](react-data-grid/index.md) |
| [Pigment CSS](https://github.com/mui/pigment-css) | Zero-runtime CSS-in-JS                                                                                | "Alpha phase, currently on hold"                      |
| [Toolpad](https://github.com/mui/toolpad)         | Low-code builder                                                                                      | archived, "not actively maintained"                   |

Base UI is the closest to Lily: headless, no CSS shipped, WAI-ARIA patterns, data attributes for state. It is React
only; Lily is ten catalogs. Material UI is the styled layer, and its recent guides solve problems Lily's themes have.
Guides read: Base UI's composition, styling, forms, animation, accessibility and about pages; Material UI's CSS
layers, native colour, density, focus visible, localization, right-to-left, Content Security Policy and extensible
themes.

Nothing here is built yet. The tasks are in [tasks.md](../../../tasks.md#phase-90--lessons-from-mui-2026-12-16).

## Advice

### Adopt

1. **Every theme rule in a layer (P90-T1, done 2026-12-31 with a fourth layer, `lily-shared`).** Material UI can put all its styles in one `@layer mui` so Tailwind v4
   utilities win without `!important`. Lily's themes keep tokens in two layers and part of the component rules in
   `@layer lily`, but 141 top-level rules in `light.css` are outside any layer. That is why the
   [Tailwind recipe](../../../docs/patterns/tailwind/index.md) has to import a theme with `layer(lily)`, and why a theme
   the theme-picker loads by `<link>` still beats utilities. Move them into `@layer lily` in all 67 themes; an adopter's
   unlayered CSS then wins over any theme, which is what "consumer overrides win" promises. Breaking for anyone who
   relied on the old order, so it goes in a minor release with a note.
2. **Open and close animated with CSS alone (P90-T2).** Base UI marks a popup's first and last frames
   (`data-starting-style`, `data-ending-style`) so a CSS transition can run, and be cancelled halfway. Lily's popups
   are native `<dialog>` and `popover`, where the platform does the same: `@starting-style` and
   `transition-behavior: allow-discrete` on `display` and `overlay`. A recipe in docs/patterns/motion, with reduced
   motion, would answer P85-T21 (stay modal through an exit animation) without script. Nothing in Lily uses
   `@starting-style` yet.
3. **An inner focus ring where an outer one is clipped (P90-T3).** Material UI draws focus inside a control in an
   `overflow`-clipped container (tabs) and outside elsewhere. Lily's themes have six inset outlines but no rule for when
   to use one; the Roadmaps analysis found a ring clipped between joined buttons (P87-T15). Define where the ring goes
   inside (tabs, segment groups, data-grid cells, joined buttons) and test it.
4. **Say what is tested where (P90-T4).** Base UI says its components are tested on "a wide range of platforms,
   devices, browsers, screen readers". Lily's [screen-reader matrix](../../../docs/screen-reader-matrix.md) is honest that
   nothing is recorded yet; after P87-T9, link the record from the accessibility statement, per component.

### Already as good or better

- **Words:** Material UI and MUI X default to English (United States); Lily ships no default and has 64 label packs,
  drafts marked unreviewed.
- **Right-to-left:** Material UI warns that portalled components (its Dialog) do not inherit `dir`. Lily's overlays
  stay in place in the top layer (`<dialog>`, `popover`), so they inherit it.
- **Focus targets:** Base UI's `initialFocus` and `finalFocus` are Lily's `initialFocus` and `returnFocus`.
- **Forms:** Base UI's fields extend the native constraint validation API and describe a control from its description
  part; Lily's `Field` links the description and error the same way and leaves validation rules to the consumer.
- **Colour:** Material UI's "native colour" moves to `color-mix()` and relative colours; Lily's themes already use
  `color-mix()` in OKLCH.
- **Content Security Policy:** both document it ([Lily's](../../../docs/content-security-policy.md)).

### Learn from, do not copy

- **Focus.** MUI paused Pigment CSS and archived Toolpad. Lily has 674 components in ten catalogs; the 1.0 plan already
  puts Svelte first (P87). Keep it that way, and prefer finishing a catalog to starting a new one.
- **Open core.** MUI X funds its grid by putting larger features behind a paid licence. Lily is free under five
  licences; [docs/funding](../../../docs/funding/) is where that question lives.
- **`render` props and state-function classes** (`className={(state) => …}`): React idioms. Svelte has snippets and
  Lily exposes state as `data-*` attributes for CSS.

### Decline

- **A Material Design theme.** The look belongs to Google's identity; Lily's themes follow public-sector and general
  systems.
- **Component density props** (`size="small"`, `dense`) on each component: Lily's `data-density` on any ancestor
  already does it in the themes, and the button density variables (P85-T25) cover a single control.

## Sources

- https://mui.com/ and the repositories above (read 2026-12-16 through the GitHub API; nothing installed or run)
- Base UI: `docs/src/app/(docs)/react/handbook/{composition,styling,forms,animation}` and
  `overview/{accessibility,about}`
- Material UI: `docs/data/material/customization/{css-layers,css-theme-variables/native-color,density,focus-visible,right-to-left}`
  and `guides/{localization,content-security-policy,building-extensible-themes}`

---

Lily™ and Lily Design System™ are trademarks.
