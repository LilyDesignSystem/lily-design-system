# Answer

An answer is anything that responds to a question, request, action, etc. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Pairs naturally with the Question component for Q&A patterns.

- Element: `<lily-answer>`

## Usage

From the Storybook story, `components/answer.stories.ts`.

```html
<lily-answer label="Answer">The answer is 42.</lily-answer>
```

## Attributes

- `label` — optional. Accessible name via aria-label, for screen readers when no visible heading is present.

## References

- `components/answer/index.md` (canonical contract)
