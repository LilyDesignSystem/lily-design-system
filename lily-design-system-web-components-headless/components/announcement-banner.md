# AnnouncementBanner

A `<div role="region">` highlighting important messages for all users. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-announcement-banner>`

## Usage

From the Storybook story, `components/announcement-banner.stories.ts`.

```html
<lily-announcement-banner
  label="Site announcement"
  dismissible
  dismiss-label="Dismiss announcement"
  >A new feature has launched. <a href="#">Learn more</a>.</lily-announcement-banner
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the region, via aria-label.
- `live` — presence-based boolean; adds aria-live="polite" so dynamic content changes are announced.
- `dismissible` — presence-based boolean; renders a dismiss button.
- `dismiss-label` — accessible name for the dismiss button, via aria-label.

Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then sets the `hidden` attribute.

## References

- `components/announcement-banner/index.md` (canonical contract)
