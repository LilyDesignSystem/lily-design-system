# TextAreaInputWithCharacterCounter

A multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters". Renders a `<div class="text-area-input-with-character-counter">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Builds a real `<textarea>` and a counter `<span>` as children: a visible, aria-hidden count and a delayed status.

- Element: `<lily-text-area-input-with-character-counter>`

## Usage

From the Storybook story, `components/text-area-input-with-character-counter.stories.ts`.

```html
<lily-text-area-input-with-character-counter
  label="Feedback"
  max-length="500"
  placeholder="Tell us what you think…"
></lily-text-area-input-with-character-counter>
```

## Attributes

- `label` — REQUIRED. Accessible name for the textarea, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `max-length` — REQUIRED. Maximum number of characters allowed.
- `counter-template` — default "{count} / {max}", the numbers alone: no English. `{count}` and `{max}` are replaced with the actual values.
- `rows` — optional. Number of visible text rows.
- `placeholder` — optional.
- `required`, `disabled` — presence-based booleans.

## References

- `components/text-area-input-with-character-counter/index.md` (canonical contract)
- MDN textarea: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea
