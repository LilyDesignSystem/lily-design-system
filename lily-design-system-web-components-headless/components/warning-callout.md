# WarningCallout

An `<aside role="alert">` for content requiring immediate attention. role="alert" implicitly sets an assertive live region, so no explicit aria-live is needed.

- Element: `<lily-warning-callout>`

## Usage

From the Storybook story, `components/warning-callout.stories.ts`.

```html
<lily-warning-callout label="Warning">This action cannot be undone.</lily-warning-callout>
```

## Attributes

- `label` — optional; the alert content itself usually carries the message, but `label` disambiguates when multiple alerts share a page, via aria-label.

## References

- `components/warning-callout/index.md` (canonical contract)
