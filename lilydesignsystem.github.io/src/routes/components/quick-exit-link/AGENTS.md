# QuickExitLink

## Metadata

- Component: quick-exit-link
- PascalCase: QuickExitLink
- Description: a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times
- Purpose: Lets a person who may be at risk, from someone who can see their screen, leave a sensitive page at once (domestic abuse, sexual health, mental health), replacing the page in the browser's history so Back does not return to it.
- Status: experimental — added 2026-12-09; not yet exercised with a screen reader
- HTML tag: <a>
- CSS class: .quick-exit-link
- Interactive: yes

## Key Behaviors

- Renders one native `<a href>`, so it still leaves without JavaScript
- Activating it calls `onExit`, then replaces the current history entry with `href` (`location.replace`), so Back does not return to the page
- With `shortcut` (the default), pressing Shift on its own three times in a row, within 5 seconds of each press, does the same from anywhere on the page
- The logic is `shared/quick-exit.ts`, copied into every catalog

## ARIA

- A native link, named by its text (or `label`)
- `rel="nofollow noreferrer"`, so the safe site is not told which page the person came from

## Keyboard

- Tab: move to the link, which is best first on the page after the skip link
- Enter: leave
- Shift, Shift, Shift (on its own, within 5 seconds of each press), anywhere on the page: leave. Any other key starts the count again, so typing capitals never leaves

## Props

- `href`: string (required) -- the safe page to leave for, such as a weather or search site. No default: the safe page is the service's choice, by country and audience
- `label`: string (optional) -- `aria-label` when the visible text alone is not enough
- `shortcut`: boolean (default: true) -- leave when Shift is pressed on its own three times in a row, within 5 seconds of each press
- `onExit`: callback (optional) -- called just before leaving, to clear what the page holds (a form draft, a chat). Web Components and HTML: also an `exit` event. Angular: the `exit` output. Blazor: `OnExit`
- `children`: slot (required) -- the visible text, such as "Exit this page"
- `...restProps`: unknown -- additional attributes spread onto the `<a>`

## Acceptance Criteria

- [ ] Renders a `<a>` with class="quick-exit-link"
- [ ] Activating it replaces the history entry with `href`
- [ ] Shift three times leaves; another key in between does not
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Leaving replaces only the current history entry. Earlier pages of the service stay in the browser's history, and the browser may keep the pages it has cached. Tell people how to delete their history, and how to browse privately, on the service's own pages.
- The shortcut is not announced as it is pressed; say on the page that pressing Shift three times leaves.
- Without JavaScript the link still leaves, but as an ordinary link: Back returns to the page.

### Disabled links and link look-alikes

A quick exit is never disabled, and is never rendered without its `href`. A link has no disabled state: the `disabled` attribute has no effect. If an unavailable link must stay visible, set `aria-disabled="true"`, omit `href`, and use `tabindex="-1"` so it is not a misleading tab stop.

## References

- Documentation: index.md
- CSS class: .quick-exit-link in css-style-sheet-template.css
- GOV.UK Design System, "Exit this page": https://design-system.service.gov.uk/components/exit-this-page/
- Shared logic: shared/quick-exit.ts
