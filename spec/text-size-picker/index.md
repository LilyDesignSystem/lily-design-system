## Text Size Picker

Label: a stroke-drawn **"A"** icon, a bundled SVG (`viewBox="0 0 16 16"`, stroke-based), not a Unicode glyph. It was the glyph A U+0041 until 2026-09-16 (see `AGENTS/helpers.md`).

Button:

```html
<button
  type="button"
  class="text-size-picker-button"
  aria-label="Text Size Picker"
  aria-haspopup="listbox"
  aria-expanded="false"
  aria-controls="text-size-picker-list"
>
  <svg
    class="text-size-picker-icon"
    viewBox="0 0 16 16"
    width="1.05rem"
    height="1.05rem"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M4 13 7.2 3h1.6L12 13M5.4 9.5h5.2" />
  </svg>
</button>
```

Tooltip (a sibling right after the button since 2026-10-04; purely visual, holds the button's own label, not linked with
`aria-describedby`):

```html
<div
  class="text-size-picker-tooltip"
  role="tooltip"
  id="text-size-picker-tooltip"
  hidden=""
>
  Text Size Picker
</div>
```

List:

```html
<ul
  class="text-size-picker-list"
  id="text-size-picker-list"
  role="listbox"
  aria-label="Text Size Picker"
  tabindex="-1"
  hidden=""
></ul>
```

List items:

```html
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-largest"
  aria-selected="false"
>
  Largest
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-larger"
  aria-selected="false"
>
  Larger
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-large"
  aria-selected="false"
>
  Large
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-medium"
  aria-selected="false"
>
  Medium
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-small"
  aria-selected="false"
>
  Small
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-smaller"
  aria-selected="false"
>
  Smaller
</li>
<li
  role="option"
  class="text-size-picker-option"
  id="text-size-picker-option-smallest"
  aria-selected="false"
>
  Smallest
</li>
```

## User-chosen small text (2026-12-17, tasks.md P96-T40)

The author never sets text below `1rem`; a person may choose a smaller size for themselves ([responsive](../responsive/index.md#user-chosen-small-text-2026-12-17-tasksmd-p96-t40)).
The scale has ten steps, exported as `TEXT_SIZE_STEPS` in all nine catalogs (`TextSizeSteps` in Blazor):

| Step                                              | Share of the browser's size   | Who may make it the default |
| ------------------------------------------------- | ----------------------------- | --------------------------- |
| `largest`, `larger`, `large`                      | 150%, 125%, 110%              | the author                  |
| `normal`                                          | 100%                          | the author                  |
| `small`, `smaller`, `smallest`                    | 95%, 90%, 80%                 | the author                  |
| `tiny`, `tinier`, `tiniest` (`USER_CHOSEN_SIZES`) | 75%, 62.5%, 50% (8px at 16px) | nobody: the person chooses  |

- **Chosen per person, kept like any other choice.** A stored choice (`storageKey`) or a bound / controlled `value` (such as one read
  from the app's cookie) of a user-chosen step is applied as it is.
- **Never the default.** `initialSize(sizes, defaultValue)` resolves the starting size: `defaultValue`, else `"medium"`, else
  `"normal"`, else the first size that is not user-chosen, else none (no `data-text-size`, so the browser's own size). A
  `defaultValue` that is user-chosen throws a `RangeError` when the picker is built, on the server as in the browser.
  Per catalog: Angular throws in `ngOnInit`; Solid's error reaches the consumer's `Errored` boundary; the HTML and Web
  Components elements throw when they connect (reported, nothing rendered) and from the `defaultValue` setter; the Nunjucks
  macro fails the render (it calls a name that is never defined, as Nunjucks has no `throw`) and `initTextSizePicker` throws for
  hand-written markup; Blazor throws `ArgumentOutOfRangeException` in `OnParametersSet` (`InitialSize`, `UserChosenSizes`).
- **Names from the consumer.** `textSizeLabels(pack)` gives `tiny`, `tinier` and `tiniest` in English; the other 63 packs await
  drafts (`AWAITING_DRAFTS` in `shared/label-pack.ts`), so an app in another language passes its own `sizeLabels` for them.
- **The themes map the steps** as percentages of the browser's size, so browser zoom still enlarges everything, all ten of them
  since 2026-12-17 (`bin/check-theme` rule 13). Each step also sets `--lily-text-scale`, and clinical values keep a floor of 0.75 of
  the browser's size at every step (`bin/check-theme` rule 32; [responsive](../responsive/index.md#user-chosen-small-text-2026-12-17-tasksmd-p96-t40)).

## Acceptance criteria

- [x] Shipped as its own package in all eight frameworks: `bin/list-helper-packages <framework>` lists `<framework>-text-size-picker` for
      svelte, react, vue, angular, html, web-components, nunjucks and blazor (checked 2026-10-30).
- [x] The HTML and Web Components packages carry the same class hooks, events and observed attributes (`bin/check-port-parity`,
      in `bin/test`).
- [x] The page-header rules in [AGENTS/helpers.md](../../AGENTS/helpers.md) apply: no English default text, the icon is
      decorative (`aria-hidden`), and the accessible name is the consumer's `label`.
- [x] The user-chosen steps `tiny`, `tinier` and `tiniest` are kept per person and never the default (Svelte and React tests, P96-T40).
- [x] The same in Vue, Angular, Solid, HTML, Web Components, Nunjucks and Blazor (P96-T44 parity, each with tests that fail
      against the old fallback).
- [x] Every theme maps `tiny`, `tinier` and `tiniest`, with the clinical-value floor (2026-12-17; `bin/check-theme` rules 13 and 32;
      `browser-tests/clinical-value-floor-themed.browser.ts` in Svelte).
- [ ] Verified in a real browser in Chromium, Firefox and WebKit for every framework (today: unit tests per package, and the
      example apps' own e2e where they use this picker).

## Related topics

[helpers](../helpers/index.md) · [theme-picker](../theme-picker/index.md) · [responsive](../responsive/index.md)
