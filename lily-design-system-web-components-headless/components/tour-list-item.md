# TourListItem

TourListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). A `<ol>`/`<ul>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

Since there is no host instance left after upgrade, "current" here means the step's INITIAL visibility at render time, not a live-toggling tour — a consumer building a dynamic tour needs its own script regardless of framework; this headless contract only fixes the per-step markup.

- Element: `<lily-tour-list-item>`

## Usage

From the Storybook story, `components/tour-list-item.stories.ts`.

```html
<ol class="tour-list">
  <lily-tour-list-item
    label="Welcome"
    current
    step-number="1"
    total-steps="3"
    ><p>Welcome to the app!</p></lily-tour-list-item
  >
</ol>
```

## Attributes

- `label` — REQUIRED. Accessible name for this step; combined with step-template (with step-number and total-steps), {label}, {step} and {total} filled in; no English default.
- `current` — presence-based boolean, default false. When absent, the step is hidden from layout (`hidden`) and from assistive technology (aria-hidden="true").
- `step-number` — optional. 1-based step number.
- `total-steps` — optional. Total number of steps in the tour.
- `step-template` — optional. The step's whole name, e.g. "{label} (Step {step} of {total})".
- `...rest` — spread onto the `<li>`.

## References

- `components/tour-list-item/index.md` (canonical contract)
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
- WAI-ARIA aria-current: https://www.w3.org/TR/wai-aria-1.2/#aria-current
