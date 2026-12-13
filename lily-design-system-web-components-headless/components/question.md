# Question

A `<div class="question">` for content that asks for information, invites a response, or tests knowledge — pairs naturally with the Answer component for Q&A patterns. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-question>`

## Usage

From the Storybook story, `components/question.stories.ts`.

```html
<lily-question>What is your favourite colour?</lily-question>
```

## Attributes

- `label` — optional. Accessible label, via aria-label, for when no visible heading is present.

## References

- `components/question/index.md` (canonical contract)
