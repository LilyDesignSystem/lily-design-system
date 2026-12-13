# AnnouncementBanner

A banner announcing news or a service notice. Renders a `<div>` with the `announcement-banner` hook;

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The announcement.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<AnnouncementBanner label="…">…</AnnouncementBanner>
```

```tsx
<AnnouncementBanner label="Service notice">The service is closed on Monday.</AnnouncementBanner>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given
- role="region" on the root, so the label is valid

## Internationalization

- No hardcoded user-facing strings

## References

- WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region
