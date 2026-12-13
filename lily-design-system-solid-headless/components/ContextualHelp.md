# ContextualHelp

A help button that opens a popover with explanatory content. Inspired by Adobe Spectrum.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the help trigger button (its accessible name).
- `triggerLabel` — string, REQUIRED. Visible text of the trigger, such as "?" or "؟". No default: the glyph is the consumer's, per script and locale; pass "" when CSS draws an icon.
- `expanded` — boolean, default false. Whether the popover is open (initial and controlled value).
- `onChange` — (value: boolean) => void. Called when the panel opens or closes (trigger, Escape, light dismiss).
- `onClick` — trigger click handler; event.preventDefault() stops the toggle.
- `children` — JSX.Element, optional. Popover content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Behavior

- Renders a `<button>` trigger with aria-haspopup="dialog", aria-expanded, aria-controls, and command="toggle-popover" commandfor={panelId} (popovertarget for engines before command/commandfor)
- Renders a `<div role="dialog" popover="auto">` panel with the panel id from createUniqueId(): the native Popover API opens it, closes it on Escape and on a click outside (light dismiss), with no script
- The panel's toggle event keeps aria-expanded in step
- Where the Popover API is missing (jsdom, old engines) the click toggles and the panel uses `hidden`

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- Adobe Spectrum ContextualHelp: https://spectrum.adobe.com/page/contextual-help/
- HTML command and commandfor: https://html.spec.whatwg.org/multipage/form-elements.html#attr-button-command
