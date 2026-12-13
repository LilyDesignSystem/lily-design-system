# ActionGroup

A group of action buttons that can collapse to an overflow menu when space is constrained. The visible action buttons are passed via `children`; the overflow menu content is passed via the `overflow` prop (NOT children). Inspired by Adobe Spectrum.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the group.
- `overflowOpen` — boolean, default false. Whether the overflow menu is open.
- `overflowLabel` — string, optional. aria-label for the overflow trigger button.
- `onOverflowToggle` — overflow trigger click handler.
- `children` — JSX.Element, optional. The visible action buttons.
- `overflow` — JSX.Element, optional. Content for the overflow menu.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Behavior

- The overflow trigger and overflow menu only render when `overflow` is provided.

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- Adobe Spectrum ActionGroup: https://spectrum.adobe.com/page/action-group/
