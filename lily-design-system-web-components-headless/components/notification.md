# Notification

A live-region `<div>` delivering a brief message about an event or update. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-notification>`

## Usage

From the Storybook story, `components/notification.stories.ts`.

```html
<lily-notification label="Success">Your changes have been saved.</lily-notification>
```

## Attributes

- `label` — optional. Accessible name for the notification region, via aria-label.
- `urgent` — presence-based boolean. When present, uses role="alert" and aria-live="assertive" instead of role="status"/aria-live="polite".

## References

- `components/notification/index.md` (canonical contract)
- WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert
- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
