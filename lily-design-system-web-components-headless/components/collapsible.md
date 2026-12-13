# Collapsible

A container that can be expanded or collapsed, built on native `<details>`/`<summary>` elements — no custom ARIA needed, since the browser handles all expanded/collapsed announcements.

Follows the canonical contract's `<details>`.

- Element: `<lily-collapsible>`

## Usage

From the Storybook story, `components/collapsible.stories.ts`.

```html
<lily-collapsible summary="Advanced settings"
  >Advanced configuration options go here.</lily-collapsible
>
```

## Attributes

- `summary` — REQUIRED. The clickable summary text shown as the toggle trigger.
- `open` — presence-based boolean; bindable both ways (`el.toggleAttribute("open")` and native user interaction stay in sync).

Fires a bubbling, composed "lily-change" CustomEvent<{ open: boolean }> whenever the state changes by user interaction.

## Keyboard

Enter/Space toggle the disclosure (native `<summary>` behaviour).

## References

- `components/collapsible/index.md` (canonical contract)
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
