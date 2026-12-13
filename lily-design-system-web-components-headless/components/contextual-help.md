# ContextualHelp

A `<div class="contextual-help">` disclosure: a trigger button that opens a panel of supplementary content. The custom element itself stands in for the wrapper div (see lib/dom-utils.applySelfClassName) — its own light-DOM content is the panel body, moved into the generated panel element at connect time.

The panel is popover="auto" and the trigger names it with command="toggle-popover" commandfor (and popovertarget, for engines before command/commandfor): the browser opens it, and closes it on Escape and on a click outside it (light dismiss). The panel's `toggle` event writes the state back to `expanded`. Where the Popover API is missing (jsdom, old engines) the trigger's click toggles `expanded` and the panel's `hidden`.

- Element: `<lily-contextual-help>`

## Usage

From the Storybook story, `components/contextual-help.stories.ts`.

```html
<lily-contextual-help
  label="What is this?"
  trigger-label="?"
  >This field controls the account's display name.</lily-contextual-help
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the trigger, via aria-label.
- `trigger-label` — REQUIRED. Visible text of the trigger, such as "?" or "؟". No default: the glyph is the consumer's; leave it empty when CSS draws an icon.
- `expanded` — presence-based boolean; bindable.

Fires a bubbling, composed "lily-click" CustomEvent when the trigger is activated (after this component's own fallback toggling has run).

## References

- `components/contextual-help/index.md` (canonical contract)
- HTML command and commandfor: https://html.spec.whatwg.org/multipage/form-elements.html#attr-button-command
