# CharacterCounter

## Metadata

- Component: character-counter
- PascalCase: CharacterCounter
- Description: a counter showing remaining or used characters in a text field
- Purpose: Tells people how many characters they have typed against a limit.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <span>
- CSS class: .character-counter
- Interactive: no

## Key Behaviors

- Renders as a `<span>` holding `.character-counter-text` (the visible count, `aria-hidden="true"`) and `.character-counter-status` (a visually hidden `role="status"`, named by `label`), which takes the same text once the count has stopped changing for `announceDelay` ms (default 1000)
- Uses derived value to compute `remaining` count and `overLimit` boolean from `count` and `max` props
- Displays "count / max" when `max` is provided, otherwise displays just the count
- Exposes data attributes for consumer CSS: `data-count`, `data-max`, `data-remaining`, `data-over-limit`
- The `data-over-limit` attribute is only present when the count exceeds the max, enabling conditional styling
- Spreads `...restProps` on the root `<span>` element for consumer customization

## ARIA

- `role="status"` on `.character-counter-status`, updated only after a pause in typing, so a run of keystrokes is one announcement
- `aria-hidden="true"` on the visible count, so it is not read twice
- `aria-label` (from `label`) names the status
- `aria-label` -- set from the `label` prop to provide context for what the counter represents

## Keyboard

- No keyboard interactions — this is a passive element

## Props

- `count`: number (default: 0) -- current character count
  - To count the way the field's validator does, take both from `measureText(value, max, { trim, unit })` (exported by the Svelte, React, Vue, Solid, Angular and Web Components packages; Svelte also has it alone, as `@lilydesignsystem/svelte-headless/text-length`): grapheme clusters by default, so an emoji with a skin tone or a flag is one character; `unit: "utf16"` matches a native `maxlength` (tasks.md P85-T31). Swift (`LilyCore`) and Kotlin (`lily-core`) have the same two functions; they have no CharacterCounter component, so your view shows the words.
- `max`: number (optional) -- maximum allowed characters; when provided, enables remaining/over-limit tracking
- `label`: string (optional) -- names the status, via `aria-label`
- `announceDelay`: number (default: 1000) -- milliseconds of quiet before the status takes the new count
- `threshold`: number (optional) -- the count from which the counter speaks: below it the status is empty and `data-below-threshold` is set (the Roadmaps audit, 2026-12-16; Svelte, React, Vue, Solid, Angular and Web Components)
- `format`: function (optional) -- your words for the count, given `{ count, max, remaining, over }` (the shape `measureText` returns), for the visible text and the status; default "count / max", numbers only (Svelte, React, Vue, Solid, Angular and Web Components, where it is a property, not an attribute)
- A count that has not changed starts no timer

## Acceptance Criteria

- [ ] Renders <span> element with class="character-counter"
- [ ] Has aria-label attribute
- [ ] Has a role="status" inside it that is updated only after a pause in typing
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .character-counter in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/character-counter.html
