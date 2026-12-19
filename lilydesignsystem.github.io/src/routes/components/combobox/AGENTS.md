# Combobox

## Metadata

- Component: combobox
- PascalCase: Combobox
- Description: a text input combined with a dropdown list for filtering options
- Purpose: Lets people type to filter a list and pick from it, or enter their own text. Use a select for a short fixed list.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .combobox
- Interactive: yes

## Key Behaviors

- Renders a wrapper `<div>` containing an `<input>` with `role="combobox"` and an always-rendered `<div popover="manual">` with `role="listbox"`.
- Generates a unique `listboxId` using random string for the `aria-controls` relationship between input and listbox.
- The `value` prop uses two-way binding of the input text.
- The `open` prop uses two-way binding of dropdown visibility.
- The listbox is `display: none` while closed (Popover API, or the `hidden` attribute where it is missing), so it stays a valid `aria-controls` target.
- Focus stays in the input: the highlighted option is `aria-activedescendant`, with `aria-selected` and `data-active` on the option.
- Typing opens the list and drops the highlight; blur closes it; clicking an option chooses it, and pressing one keeps focus in the input.
- An option that is `hidden` or `aria-disabled="true"` is skipped. An option's value is its `data-value`, else its text.
- Filtering stays the consumer's. The component navigates whatever options are present.
- Form value (tasks.md P96-T45; every web catalog since 2026-12-17): `selected` (bindable) is the chosen option's value (`data-value`, else its text), and typing clears it, since the text then names no chosen option. With `name`, a hidden `<input name>` inside the wrapper sends `selected`, the option's value, never the words in the field, so the consumer adds no hidden input of their own. A form reset puts the text and `selected` back to what they were given first, one tick after `reset`, unless the reset was cancelled. Per catalog: Svelte, React (`selected` with `onSelectedChange`), Vue (`v-model:selected`), Solid (`selected` with `onSelectedChange`), Angular (`[(selectedValue)]`, since its `(selected)` output is already the event of choosing) and Blazor (`@bind-Selected`, `Name`, `Form`, `InputId`) render the hidden input; Nunjucks renders it from `name` (no longer on the text input, which would send the typed words), `selected` and `form`, and `combobox.js` (`shared/combobox-client.js`) writes, clears and resets it; in HTML write the hidden input inside the `.combobox` and the snippet's script does the same; in Alpine bind it with `x-bind="field"` (`lilyCombobox(value, open, selected)`). Web Components use `ElementInternals` instead (`formAssociated`, the host's `name`, `selected` and `input-id`, `formResetCallback`)
- Spreads `restProps` onto the outer wrapper `<div>`.

## ARIA

- `role="combobox"` -- on the `<input>`, identifies it as a combobox widget.
- `aria-label` -- provides an accessible name for both the input and the listbox.
- `aria-expanded` -- reflects the `open` state, telling screen readers whether the dropdown is visible.
- `aria-controls` -- links the input to its associated listbox by ID.
- `aria-autocomplete="list"` -- indicates the input provides autocomplete suggestions via a list.
- `role="listbox"` -- on the dropdown container, identifies it as a list of selectable options.

## Keyboard

- ArrowDown, ArrowUp: open on the first or last option; while open, move and wrap
- Home, End: jump to the first or last option while open; while closed they stay the caret's
- Enter: choose the highlighted option; with none highlighted it is left alone, so a form still submits
- Escape: close while open; while closed it is left alone, so an enclosing dialog still gets it
- Alt+ArrowDown: open without moving the highlight
- Alt+ArrowUp: close
- A key during IME composition belongs to the IME

This is the APG combobox with list autocomplete and manual selection, in every catalog, from `shared/combobox-keys.ts`, its plain copy `shared/combobox-client.js`, or their ports, all held to the `combobox` pattern contract. Choose [Autosuggest](../autosuggest/) to pass suggestions as data rather than as markup.

## Props

- `label`: string (optional when a `<label for>` (through `inputId`) or `labelledBy` names the control; tasks.md P85-T24) -- accessible name applied via `aria-label` on both the input and listbox.
- `labelledBy`: string (optional) -- the id of a visible label that is not a `<label>` (a heading, a legend), set as `aria-labelledby` on the inner control; an `aria-labelledby` passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).
- `describedBy`: string (optional) -- ids for `aria-describedby` on the inner `<input>`, such as `Field`'s description and error (its `describedBy`); rest props go to the wrapper, so they cannot carry it (tasks.md P96-T17; Svelte, then React, Vue, Solid, Angular, Blazor (`DescribedBy`, `Invalid`), Web Components (`described-by`, `invalid`) and Nunjucks since 2026-12-17; in HTML and Alpine write the attributes on the `<input>`. In Swift and Kotlin a combobox is the platform control (`mobile/components-mobile.tsv`: Picker or Menu, ExposedDropdownMenuBox), placed in `Field`: its `description` is the accessibility hint (Swift) or follows the label in the spoken name (Kotlin), as `describedBy` does, and its `error` is the invalid state, spoken first in the hint on iOS, which has no invalid trait, and set as `semantics { error() }` on Android; tested in `SemanticsTests.swift`, `RenderTests.swift` and `ComponentSemanticsTest.kt` since 2026-12-17).
- `invalid`: boolean (default: `false`) -- `aria-invalid="true"` on the inner `<input>` while an error is shown, such as `Field`'s `invalid` (tasks.md P96-T17; the same catalogs).
- `value`: string (default: `""`) -- bindable current text input value.
- `selected`: string (default: `""`) -- bindable; the chosen option's value, `""` while nothing is chosen (every web catalog, P96-T45; Angular `selectedValue`).
- `name`: string (optional) -- form field name; a hidden input sends `selected` with the form (every web catalog, P96-T45; Web Components through `ElementInternals`).
- `form`: string (optional) -- the id of the form the hidden input belongs to, when the combobox sits outside it.
- `open`: boolean (default: `false`) -- bindable dropdown visibility state.
- `resultCount`: number (optional) -- how many options match the text, as the consumer counts them (the consumer filters the options)
- `resultsLabel`: (count) => string (optional) -- the count in the consumer's words ("4 matches"), in a polite `combobox-status` region after the listbox, updated when typing pauses
- `noResultsLabel`: string (optional) -- the consumer's words when nothing matches, shown and announced in the same region
- `statusDelay`: number (default 500) -- how long typing must pause, in milliseconds, before the count is announced (Blazor updates at once)
- `onSelect`: function, optional -- called with the chosen option's value (`selected` output in Angular, `select` event in Vue, `OnSelect` in Blazor, `lily-change` in Web Components, `lily:select` in Alpine, `combobox-select` in HTML and Nunjucks).
- `children`: slot (required) -- `role="option"` elements rendered inside the listbox dropdown.
- `...restProps`: unknown -- additional attributes spread onto the wrapper `<div>`.
- Wrapping (fixed): ArrowDown and ArrowUp wrap while the list is open.
- Closing (fixed): Escape, Alt+ArrowUp, choosing an option and leaving the input close the list.
- Delay (`statusDelay`, default 500): how long typing must pause, in milliseconds, before the result count is announced.

## Native platform

- Decision: native
- Uses: native <input role="combobox">; listbox div popover="manual" shown from the open state
- Could use: CSS anchor positioning to the input (theme)
- Notes: P16-T4 (2026-10-31): in Svelte, React, Vue, HTML, Alpine and Web Components, and Angular and Blazor, always rendered with popover="manual". Nunjucks keeps the hidden attribute: its macros render the state on the server and have no script to call showPopover(), and a manual popover cannot be open in server-rendered HTML. Always rendered with popover="manual" and opened by the state through Popover/popover.ts, with the hidden attribute where the Popover API is missing (jsdom, older engines). Top layer removes z-index and overflow clipping; Escape and light dismiss stay the consumer's. APG combobox keeps focus in the input and moves aria-activedescendant through options; <datalist> cannot do that, cannot hold rich options, and screen-reader support varies. manual, because auto light dismiss would fight the input keeping focus.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="combobox"
- [ ] Has aria-label attribute
- [ ] Has role="combobox"
- [ ] Keyboard navigation works correctly
- [ ] With `name`, a form sends the chosen option's value, nothing after the person types over it, and a form reset restores the first text and selection
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .combobox in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/combobox.html
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
