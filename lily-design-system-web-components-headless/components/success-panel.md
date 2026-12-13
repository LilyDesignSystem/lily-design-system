# SuccessPanel

A panel confirming a task has been completed. Renders a `<div role="status">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

DEVIATION FLAG: the canonical AGENTS.md describes a fixed internal composition (a configurable heading, a `reference` line, `role="alert"` + `aria-live="polite"`) that none of the three cross-checked reference implementations (Svelte, React, Vue) actually build — all three render the simpler shape below (role="status", aria-label, plain children). This port follows the implemented cross-framework consensus.

- Element: `<lily-success-panel>`

## Usage

From the Storybook story, `components/success-panel.stories.ts`.

```html
<lily-success-panel label="Application complete"
  ><h1>Application complete</h1>
  <p>Your reference number is ABC123.</p></lily-success-panel
>
```

## Attributes

- `label` — optional; aria-label for the panel.

## References

- `components/success-panel/index.md` (canonical contract)
- GOV.UK Confirmation pages pattern: https://design-system.service.gov.uk/patterns/confirmation-pages/
