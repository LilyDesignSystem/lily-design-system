# QuickExitLink

a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times

- Renders one native `<a href>`, so it still leaves without JavaScript
- Activating it calls `onExit`, then replaces the current history entry with `href` (`location.replace`), so Back does not return to the page
- With `shortcut` (the default), pressing Shift on its own three times in a row, within 5 seconds of each press, does the same from anywhere on the page
- The logic is `shared/quick-exit.ts`, copied into every catalog

## Props

- `href`: string (required) -- the safe page to leave for, such as a weather or search site. No default: the safe page is the service's choice, by country and audience
- `label`: string (optional) -- `aria-label` when the visible text alone is not enough
- `shortcut`: boolean (default: true) -- leave when Shift is pressed on its own three times in a row, within 5 seconds of each press
- `onExit`: callback (optional) -- called just before leaving, to clear what the page holds (a form draft, a chat). Web Components and HTML: also an `exit` event. Angular: the `exit` output. Blazor: `OnExit`
- `children`: slot (required) -- the visible text, such as "Exit this page"
- `...restProps`: unknown -- additional attributes spread onto the `<a>`

## Usage

Nunjucks params are described at the top of `macro.njk`. Load `components/quick-exit-link/quick-exit-link.js` and call `autoInit()`.

```njk
{% from "components/quick-exit-link/macro.njk" import quickExitLink %}
{{ quickExitLink({ href: "https://www.example.org/weather", text: "Exit this page" }) }}
```

## Keyboard

- Tab: move to the link, which is best first on the page after the skip link
- Enter: leave
- Shift, Shift, Shift (on its own, within 5 seconds of each press), anywhere on the page: leave. Any other key starts the count again, so typing capitals never leaves
