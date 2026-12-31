# Incremental adoption with CSS layers

How to bring a Lily™ theme into an application that already has its own stylesheet, one part at a time, so the theme and
the application never fight over load order or specificity (tasks.md P96-T27, from the Roadmaps tracker "Document
incremental adoption with CSS layers"). The examples use the NHS Wales DHCW themes and the Roadmaps editor's shape: its
own dark palette, a navy header in both themes, and its own button colours. The same steps work for any of the 74 themes.

## Where Lily's layers sit

Every rule of a theme stylesheet is in one of four named cascade layers, in this order, lowest first:

| Layer                 | What it holds                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lily-theme-default`  | The theme's tokens on `:where(:root)`: colours, radii, spacing and the font stack, as custom properties                                                       |
| `lily-theme-selected` | The same tokens on `:where(:root[data-theme="{slug}"])`, so with several themes loaded the one named wins                                                     |
| `lily`                | The component rules, each on `:where(.{class})`, so a single class of yours outranks them inside the same layer                                               |
| `lily-shared`         | The rules that must beat the component rules: reflow guards, target sizes, density, writing-system fonts, text size, reduced motion, forced colours and print |

Each file starts with `@layer lily-theme-default, lily-theme-selected, lily, lily-shared;`. Normal rules in a layer lose to normal
rules outside every layer, whatever their specificity, and an earlier layer loses to a later one. So your unlayered CSS always wins,
and so does any layer of yours that you name after `lily-shared`.

**Up to themes 0.18.1, some rules were in no layer.** About 170 top-level blocks of each theme, those now in `lily-shared`, beat every
layered rule of yours. With one of those versions, import the theme into a layer as below. `preferences.css`, the text size and
reduced motion rules on their own, is still unlayered, so that a page's own layers do not switch off a person's choice.

## What a theme changes on your own plain elements

Lily's component rules need a Lily class, so most of your page keeps its look. Loading any of the 74 themes still changes these
things on elements that have none:

| Element                                                 | What changes                                                                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The page                                                | `color-scheme`, light or dark, so text, links and native controls you have not coloured follow it; a line height of 1.5 |
| `a`, `code`, `td`                                       | `overflow-wrap`: a long word breaks instead of widening the page                                                        |
| `th`                                                    | `overflow-wrap`: the same, but a column never shrinks below a whole word                                                |
| `table`, `pre`                                          | `max-width` of the space they are in                                                                                    |
| `pre`                                                   | `overflow`: it scrolls inside itself                                                                                    |
| `input`, `select`, `textarea` (not a checkbox or radio) | `min-height` of 24px, a size that can be pressed (WCAG 2.5.8)                                                           |
| `dialog`                                                | `transition-property`: it fades                                                                                         |

- The line height is why a page grows a little: a header of plain text is a third taller. To keep your own, set `line-height` on
  `html` in your stylesheet.
- The three `-for-practitioners` themes are for dense staff tools. They also set the whole page's text to 14px, and two of them its
  font, text colour and background.
- `tokens.css` alone ([palette](../palette/index.md)) changes only the `color-scheme`: take that if you want the colours and nothing
  else.
- This is the page at rest with a mouse. On a touch screen a plain `button`, `input`, `select`, `textarea` or `summary` is also at
  least 44 by 44px (WCAG 2.5.5), checkboxes and radios included.

`browser-tests/bare-elements-themed.browser.ts` in the Svelte package checks the list for every theme in Chromium, Firefox and
WebKit.

## Name the layers

Name every layer once, lowest first, before any stylesheet loads:

```css
@layer reset, lily-theme-default, lily-theme-selected, lily, lily-shared, base, controls, components;
```

- Any rule in `base`, `controls` or `components` now beats the theme, and the theme beats `reset`.
- This works for a theme loaded by a `<link>`, and so for one that the theme-picker swaps.
- Layers you do not name here come after these, in the order they appear.
- A later layer of yours can also undo what the shared rules are for. Keep targets at least 24 by 24px, the focus ring visible, and
  the chosen text size and reduced motion working.

## Or import the theme into one layer of yours

This gives Lily a single name in your order. It is also what themes 0.18.1 and earlier need.

Name your layers before any `@import`, and import the theme into the one you put lowest after your reset:

```css
/* globals.css */
@layer reset, lily, base, controls, components, emphasis;

@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system.css"
  layer(lily);
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css"
  layer(lily);
@import "./controls.css" layer(controls);
@import "./layout.css" layer(components);
```

- Inside your `lily` layer the theme's own layers become `lily.lily-theme-default`, `lily.lily-theme-selected`, `lily.lily` and
  `lily.lily-shared`, in the same order. Nothing changes inside the theme; all of it now sits below `base`, `controls`,
  `components` and `emphasis`, so any rule of yours wins.
- Your first `@layer` statement fixes the order. The theme's own statement is nested inside `lily` and cannot move
  your layers.
- Both DHCW themes load into the same layer. `data-theme` on the root picks one, whichever loaded last, because
  `lily-theme-selected` outranks `lily-theme-default` in each.
- Your own unlayered rules still win over everything. Keep that for the few rules that must, such as the focus
  indicator, rather than as a habit.
- `<link>` cannot put a stylesheet in a layer. Without a bundler, link one small stylesheet of yours that holds the
  `@layer` statement and `@import url("/themes/{slug}.css") layer(lily);`. The theme-picker helper swaps a managed
  `<link>`, so with it name the layers instead, as above.

## Map selected JSON tokens to local variables

The tokens behind each theme are strict DTCG 2025.10 JSON in the repository, `themes/tokens/{slug}.json` (not in the npm
package, which ships the CSS). Pin a copy at a release tag and copy only the tokens you use into your own variable names
at build time, so a token you have not chosen never reaches your pages:

```js
// scripts/lily-tokens.mjs: copy selected Lily DTCG tokens into local variables, at build time.
// node scripts/lily-tokens.mjs vendor/lily/united-kingdom-national-health-service-wales-dhcw-design-system.json > src/styles/lily-tokens.css
import { readFileSync } from "node:fs";

const tokens = JSON.parse(readFileSync(process.argv[2], "utf8"));

// Your variable name, then the token's path in the JSON. Take only what you use.
const pick = {
  "--app-navy": "color.primary",
  "--app-on-navy": "color.primary-content",
  "--app-focus": "lily.focus-ring",
  "--app-focus-text": "lily.focus-text",
  "--app-link": "lily.theme-link",
  "--app-radius": "radius.field",
};

function css(path) {
  const token = path.split(".").reduce((node, key) => node?.[key], tokens);
  if (!token || !("$value" in token)) throw new Error(`no token at ${path}`);
  const value = token.$value;
  if (token.$type === "color") {
    if (value.hex) return value.hex;
    if (value.colorSpace === "oklch") return `oklch(${value.components.join(" ")})`;
    throw new Error(`${path}: colour space ${value.colorSpace} is not handled here`);
  }
  if (token.$type === "dimension") return `${value.value}${value.unit}`;
  if (token.$type === "number") return String(value);
  throw new Error(`${path}: type ${token.$type} is not handled here`);
}

const lines = Object.entries(pick).map(([name, path]) => `        ${name}: ${css(path)};`);
console.log(
  `/* Generated from ${process.argv[2]}; do not edit. */\n@layer base {\n    :root {\n${lines.join("\n")}\n    }\n}`,
);
```

For the DHCW Light JSON this writes `--app-navy: #1b365d`, `--app-focus: #ffeb3b`, `--app-link: #005aa8` and
`--app-radius: 0.25rem`; for Dark, `--app-navy: oklch(0.539 0.092 255.6)` and `--app-link: #8ab8e6`. A token that is
missing or of a kind the script does not handle stops the build rather than writing a guess. Map a colour together with
its `-content` pair, and check your pairs with a contrast test, as Roadmaps' editor does against the published JSON.

When the theme stylesheet is loaded anyway, aliasing its custom properties is simpler, and follows a theme switch:

```css
@layer base {
  :root {
    --app-navy: var(--color-primary);
    --app-focus: var(--lily-focus-ring);
  }
}
```

## Keep your own dark palette and navy header

Your semantic tokens (`--background`, `--primary`, `--header`) and Lily's (`--color-base-100`, `--color-primary`,
`--lily-brand`) have different names, so loading a theme changes none of yours. Keep your `.dark` palette in `base`,
and set `data-theme` beside your `.dark` class (in the same pre-paint script), so Lily's components follow the same
choice:

```js
root.classList.toggle("dark", dark);
root.dataset.theme = dark
  ? "united-kingdom-national-health-service-wales-dhcw-design-system-dark"
  : "united-kingdom-national-health-service-wales-dhcw-design-system";
```

To keep the navy header in both themes, give Lily's header its colours from yours, through the header variables the themes
read (the inverse header in [components/header/AGENTS.md](../../../components/header/AGENTS.md)):

```css
@layer components {
  .header {
    --lily-header-background: var(--header);
    --lily-header-color: var(--header-foreground);
    --lily-header-link-color: var(--header-foreground);
  }
}
```

The DHCW focus indicator, yellow with dark text, already contrasts with navy. If your header colour needs another ring,
set `--lily-focus-ring` on `.header` too and check it reaches 3:1 against the header (WCAG 1.4.11).

## Lily's primary for switches and checkboxes, your colours for buttons

The themes draw a checked `switch-button` with `--color-primary`, and `checkbox-input`, `radio-input` and
`range-input` with `accent-color: var(--color-primary)`. Buttons read the component-scoped `--lily-button-background`
and `--lily-button-color` (see [theme.md](../../../AGENTS/theme.md#component-scoped-variables)). So, to take Lily's primary
for the choice controls, which in DHCW Dark is the lighter `oklch(53.9% 0.092 255.6)`, and keep your own button colours,
leave `--color-primary` alone and set only the button variables:

```css
@layer components {
  .button {
    --lily-button-background: var(--primary);
    --lily-button-color: var(--primary-foreground);
  }
}
```

Measured in Chromium on 2026-12-17 with both DHCW themes imported into `layer(lily)`: in Dark the button kept the
application's `#32598a` while the checkbox accent and the checked switch took `oklch(0.539 0.092 255.6)`; in Light the
button kept `#005eb8` and the controls took `#1b365d`. Mapping `--color-primary` to your own `--primary` instead would
recolour every control that reads it.

## Styling bare links without breaking `<a class="button">`

Lily themes deliberately leave bare `<a>` colours to the application (see the table above) and expose `--lily-link`,
`--lily-link-hover`, `--lily-link-active` and `--lily-link-visited`. Because `.button` lives inside `@layer lily` with
`:where()` (zero specificity), an **unlayered** `a { color: var(--lily-link); }` rule beats `@layer lily` regardless of
selector specificity and strips link-styled buttons (`<a class="button">`) of their button text colour.

Keep link-styled buttons readable in either of two ways:

```css
/* Option 1 (recommended): put base element rules in a layer before lily */
@layer reset, lily-theme-default, lily-theme-selected, lily, lily-shared, app;

@layer reset {
  a {
    color: var(--lily-link);
  }
}
```

```css
/* Option 2 (unlayered app CSS): exclude button hooks from bare anchor rules */
a:not(.button, [class$="-button"], [class*="-button "]) {
  color: var(--lily-link);
}
```

Inside a `.hero` banner, every theme already excludes `.button` and `*-button` hooks from its hero link rules so call-to-action
link buttons keep their button contrast.

## Check before you remove local CSS

- Compare the computed colours of each replaced element in Light and Dark, with keyboard focus, hover and press, at 320px
  and at 400% zoom, in Chromium, Firefox and WebKit.
- Load a page that does not use the replaced component and check nothing on it moved or changed colour.
- Fonts are yours to load: see [self-hosted fonts](../self-hosted-fonts/index.md).
- The same steps are summarised in [best practices](../../best-practices/index.md#start-small).

---

Lily™ and Lily Design System™ are trademarks.
