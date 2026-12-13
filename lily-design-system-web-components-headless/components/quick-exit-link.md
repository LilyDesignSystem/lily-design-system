# QuickExitLink

QuickExitLink — a link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see their screen. Activating it dispatches `exit`, then replaces the current history entry with href, so Back does not return. Shift pressed on its own three times leaves from anywhere on the page, unless the `no-shortcut` attribute is set. The logic is lib/quick-exit.ts (shared/quick-exit.ts).

- Element: `<lily-quick-exit-link>`

## Usage

From the Storybook story, `components/quick-exit-link.stories.ts`.

```html
<lily-quick-exit-link
  href="https://www.example.org/"
  no-shortcut
  >Exit this page</lily-quick-exit-link
>
```

## Attributes

- href — required. The safe page. No default.
- label — optional. aria-label when the visible text is not enough.
- `no-shortcut` — optional. Turns off Shift three times.

## Properties

- `onExit` — optional. Called just before leaving (the `exit` event fires too).
