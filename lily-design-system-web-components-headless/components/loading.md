# Loading

A live-region `<div>` announcing that content or an action is being processed. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-loading>`

## Usage

From the Storybook story, `components/loading.stories.ts`.

```html
<lily-loading label="Loading dashboard"><span>Loading dashboard...</span></lily-loading>
```

## Attributes

- `label` — accessible label for the loading state, via aria-label. Required: the words are yours.

## References

- `components/loading/index.md` (canonical contract)
