# Draft

An early preliminary version of content (an article, email, report, …): a plain `<div>`. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-draft>`

## Usage

From the Storybook story, `components/draft.stories.ts`.

```html
<lily-draft
  label="Draft report"
  status="in-progress"
  ><p>This report is still a work in progress.</p></lily-draft
>
```

## Attributes

- `label` — optional. Accessible label for the draft, via aria-label.
- `status` — optional. Editorial state (e.g. "in-progress", "review", "ready-to-publish"), exposed as data-status.

## References

- `components/draft/index.md` (canonical contract)
