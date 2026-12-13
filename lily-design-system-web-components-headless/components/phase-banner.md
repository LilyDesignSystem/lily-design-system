# PhaseBanner

A `<div>` showing the service's development phase (e.g. "Alpha", "Beta") and inviting feedback. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No role by default — this is meta-information about the service, not a landmark.

- Element: `<lily-phase-banner>`

## Usage

From the Storybook story, `components/phase-banner.stories.ts`.

```html
<lily-phase-banner phase="Beta"
  >This is a new service. <a href="#">Give feedback</a>.</lily-phase-banner
>
```

## Attributes

- `phase` — REQUIRED. Phase label, e.g. "Alpha", "Beta", "Live". Rendered in `<strong class="phase-banner-phase">` before the existing content.

## References

- `components/phase-banner/index.md` (canonical contract)
