# ProgressSpinner

An indeterminate loading indicator: a `<div role="status" aria-live="polite">`. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Unlike ProgressCircle (a specific percentage), this indicates an ongoing process of unknown duration, so it carries no aria-value* attributes.

- Element: `<lily-progress-spinner>`

## Usage

From the Storybook story, `components/progress-spinner.stories.ts`.

```html
<lily-progress-spinner label="Loading data"></lily-progress-spinner>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the loading state, via aria-label.

## References

- `components/progress-spinner/index.md` (canonical contract)
- WAI-ARIA status role: https://www.w3.org/WAI/ARIA/apd/roles/status/
