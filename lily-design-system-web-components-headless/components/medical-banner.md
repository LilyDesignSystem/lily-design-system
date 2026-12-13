# MedicalBanner

A `<div role="region" aria-live="polite">` for medical information across the top of a page. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-medical-banner>`

## Usage

From the Storybook story, `components/medical-banner.stories.ts`.

```html
<lily-medical-banner
  label="Patient alerts"
  type="warning"
  dismissible
  close-label="Dismiss alert"
  >Patient has a documented penicillin allergy.</lily-medical-banner
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the banner, via aria-label.
- `type` — "info" | "success" | "warning" | "error", default "info". Exposed as data-type.
- `dismissible` — presence-based boolean; renders a dismiss button.
- `close-label` — accessible name for the dismiss button, via aria-label.

Always carries data-context="medical" to distinguish it from the plain Banner. Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then sets the `hidden` attribute.

## References

- `components/medical-banner/index.md` (canonical contract)
