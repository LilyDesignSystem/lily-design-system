# Speech separators around hidden text

How to keep the space between visible text and visually hidden text that a screen reader reads with it: a link and its
new-tab hint, a heading and its caption (tasks.md P96-T27, from the Roadmaps trackers "Preserve speech separators when
hiding text" and "Add a screen-reader example for composed text"). The markup is the recipe
[`screen-reader-span/speech-separators`](../../../recipes/screen-reader-span/speech-separators.html); the SvelteKit examples
app shows it in English and Welsh at `/speech-separators`, checked by `e2e/speech-separators.spec.ts`.

## What went wrong

In Roadmaps' English and Welsh checks with Orca and Chromium, Orca read a repository link and its hidden hint as one word,
and a roadmap's family caption ran into its title. Orca reads the text the browser exposes, run by run, and joins the runs.
Chromium exposes the text as laid out, and layout removes a collapsible space at the edge of a box: a hidden span is
clipped and absolutely positioned, so it is a box of its own, and a plain space just inside it, or just before it at the
end of the link, is gone.

Measured in Chromium on 2026-12-17 with a reference theme's `screen-reader-span` rule, joining the exposed text of a link
`Riverside Health app` + hidden `(opens in a new tab)`:

| Separator                                  | Exposed text                                |
| ------------------------------------------ | ------------------------------------------- |
| None                                       | `Riverside Health app(opens in a new tab)`  |
| A plain space before the hidden span       | `Riverside Health app(opens in a new tab)`  |
| A plain space first inside the hidden span | `Riverside Health app(opens in a new tab)`  |
| A no-break space first inside the span     | `Riverside Health app (opens in a new tab)` |
| A no-break space before the hidden span    | `Riverside Health app (opens in a new tab)` |

A heading with a block caption behaved the same: a plain `: ` hidden after the caption exposed `…Diagnostics:Product B
roadmap`, and `:&nbsp;` exposed `…Diagnostics: Product B roadmap`. The accessible names that Chromium, Firefox and WebKit
compute were spaced in every case, because the name computation adds a space around a separate box; so a test of the name
alone does not catch this. The no-break space is the one separator layout cannot collapse.

This corrected the advice for `screen-reader-span` (tasks.md P93-T5), which put a plain space before the hidden span:
that space is kept in the accessible name, and lost from the exposed text when the hidden span ends the link. The
component's docs, the summary card pattern, the recipes and the example pages now put a no-break space first inside the
hidden span, and `e2e/screen-reader-span-separators.spec.ts` checks their exposed text (tasks.md P96-T37).

## The pattern

- **A link and its new-tab hint.** Put a no-break space first inside the hidden span:
  `<a …>Riverside Health app<span class="screen-reader-span">&nbsp;(opens in a new tab)</span></a>`. In Svelte and JSX,
  `{"\u00a0"}`; in Razor and HTML, `&nbsp;`.
- **A heading and its caption.** Keep the caption inside the heading, so the heading's name says both, and end its hidden
  separator with a no-break space:
  `<h2><span>Medicines &amp; Diagnostics<span class="screen-reader-span">:&nbsp;</span></span>Product B roadmap</h2>`.
  Your CSS may show the caption as a block above the title.
- **Words and punctuation are yours.** The colon, the brackets and the hint's position are the application's choice in
  each language, as every word is; the no-break space is structure. Lily's components add no punctuation of their own;
  where one puts a hidden label before a visible value (`age-view`, `status-tag`, `kbd`, the identifier views and the
  other `*-view` components), it ends the label with a no-break space, and `data-grid`'s new-tab hint starts with one
  (tasks.md P96-T41). Each catalog's tests check it, and the Svelte browser test
  `browser-tests/hidden-text-separators.browser.ts` reads the exposed text.
- **A language change inside the heading.** A title that has no Welsh version is shown in English with `lang="en"` on
  its span, inside the Welsh heading, so a screen reader can switch voice for it.
- **Do not hide what can be visible.** Showing "(opens in a new tab)" serves everyone, and needs no hidden span.

## Check it

- **The exposed text, in Chromium.** `Accessibility.queryAXTree` with `role: "StaticText"` returns the text runs under
  an element, in order; join them with nothing between, and expect the spaces. `e2e/speech-separators.spec.ts` does this
  for both headings and the link, in English and Welsh, after switching between the DHCW Light, DHCW Dark and Dark themes,
  with the Welsh caption wrapped at 320px. It fails with the no-break spaces replaced by plain ones, or with a plain space
  before the hidden span.
- **The names, in every engine.** Check the accessible name keeps the words, their order and the separator's punctuation.
- **By keyboard and by ear.** Tab to the link and move by heading (H in browse mode) with Orca, NVDA, JAWS and VoiceOver, in
  each language, and listen for words run together. The [screen-reader matrix](../../screen-reader-matrix.md) is where to
  record what you hear.

---

Lily™ and Lily Design System™ are trademarks.
