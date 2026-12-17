# Self-hosted fonts

How to load a theme's named font from your own origin, with `font-display: swap`, and why Lily's components never preload
it for you (tasks.md P96-T27, from the Roadmaps tracker "Let applications decide when to preload Roboto"). The example is
Roboto for the two NHS Wales DHCW themes; the same steps fit any theme in [themes/fonts.tsv](../../../themes/fonts.tsv).

## What Lily does and does not do

- A theme names its Latin font stack in `--lily-font-body-latin` (DHCW: `Roboto, Arial, sans-serif`) and builds
  `--lily-font-body` from it, with the system fonts for other scripts first ([theme.md](../../../AGENTS/theme.md#writing-systems)).
- No theme, component or helper ships a font file, an `@font-face` rule or a `<link rel="preload">`. The font's licence
  is recorded as unverified in `themes/fonts.tsv`; check it before you bundle the files.
- The themes apply `--lily-font-body` to form controls, buttons and tables. Set it on your page yourself:
  `body { font-family: var(--lily-font-body); }`.

## Load the font from your own origin

A font package such as `@fontsource-variable/roboto` gives you the files and the `@font-face` rules, with
`font-display: swap` and a `unicode-range` per subset, and your bundler serves the files from your origin, so a page makes
no request to another site:

```js
// main.ts (or your root layout)
import "@fontsource-variable/roboto";
```

That package registers the family as `Roboto Variable`, a name the theme does not list, so put it first in the stack, in
your own layer ([CSS layers](../css-layers/index.md)):

```css
@layer base {
  :root {
    --lily-font-body-latin: "Roboto Variable", Roboto, Arial, sans-serif;
  }
  body {
    font-family: var(--lily-font-body);
  }
}
```

Writing the rules yourself works the same (the file names below are examples; use your package's). Keep `font-display: swap`, so text shows at once in the fallback and swaps
when the face arrives, and copy each `unicode-range` from the package's own CSS, so it matches the files:

```css
@font-face {
  font-family: "Roboto Variable";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("/fonts/roboto-latin.woff2") format("woff2");
  unicode-range:
    U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329,
    U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: "Roboto Variable";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("/fonts/roboto-latin-ext.woff2") format("woff2");
  unicode-range:
    U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329,
    U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F,
    U+A720-A7FF;
}
```

Welsh needs both faces. ŵ (U+0175) and ŷ (U+0177) are in Latin Extended-A, and ẁ, ẃ, ẅ and ỳ in Latin Extended
Additional, so they come from the Latin Extended file; the Latin file alone draws them in the fallback font.

## Preload only where you have measured it

A preload asks for the file before the stylesheet does. It can help a font that is late, and it competes with everything
else the page needs first. Roadmaps measured it on a constrained phone connection (1.6 Mbit/s, 90 ms latency, Save-Data;
7 visits per language): the public index first painted at a median 320 ms in English and in Welsh with the font found
through CSS, and 480 ms when the layout preloaded the Latin face. A preload of the Latin face also does nothing for ŵ and ŷ.

So the decision is the host's, page by page: Lily's components and helpers never add a preload, and you add one only to
the pages where a measurement shows it helps. If you do, preload the exact file your `@font-face` names, with
`crossorigin` (fonts are fetched in CORS mode, so a preload without it is wasted):

```html
<link
  rel="preload"
  href="/fonts/roboto-latin.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

## Check it

- **No other origin.** Record the page's requests and check every font comes from your origin.
- **Nothing moves when the font arrives.** `font-display: swap` draws text in the fallback first, so lines can change
  length when Roboto arrives. Check the header and any filter or count beside it stay where they were, at 320px and on a
  desktop, in English and in Welsh. If they move, reserve their space in your layout, or match the fallback's metrics
  with `size-adjust` on a local `@font-face` for Arial.
- **Which font draws ŵ and ŷ.** In Chromium, the DevTools protocol says which font rendered a node's glyphs. Put the
  letters in their own element, so every glyph counted is theirs:

```ts
const client = await page.context().newCDPSession(page);
await page.evaluate(() => document.fonts.ready);
await client.send("DOM.enable");
await client.send("CSS.enable");
const { root } = await client.send("DOM.getDocument", { depth: 0 });
const { nodeId } = await client.send("DOM.querySelector", {
  nodeId: root.nodeId,
  selector: "#welsh-letters",
});
const { fonts } = await client.send("CSS.getPlatformFontsForNode", { nodeId });
// Expect one entry: the custom (downloaded) face, not a system fallback.
expect(fonts).toEqual([expect.objectContaining({ isCustomFont: true })]);
```

- **Other pages unchanged.** A page that does not load the font, or loads another theme, renders as before.

---

Lily™ and Lily Design System™ are trademarks.
