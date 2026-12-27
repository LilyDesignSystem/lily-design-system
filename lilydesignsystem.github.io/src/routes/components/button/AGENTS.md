# Button

## Metadata

- Component: button
- PascalCase: Button
- Description: a generic clickable button element
- Purpose: Does something on this page when activated, such as saving or opening a dialog, with the native button's keyboard and form behaviour. Use a link to go somewhere instead.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <button>
- CSS class: .button
- Interactive: yes

## Key Behaviors

- Uses native `<button>` element for inherent keyboard and accessibility support
- Defaults to `type="button"` (not "submit") to prevent accidental form submissions
- `aria-pressed` only rendered when `pressed` prop is provided (toggle button pattern)
- `aria-label` provides screen reader override when button text alone is insufficient
- Native disabled attribute prevents click events automatically
- Do not use the native `disabled` for a pending (async) action: it drops focus. Keep the button focusable with `aria-busy="true"` and `aria-disabled="true"`, and refuse repeat activation: `disabled={busy}` with `disabledFocusable` (Web Components `disabled-focusable`, Blazor `DisabledFocusable`, the Nunjucks macro's `disabledFocusable` with `widget-init.js`) and `aria-busy={busy}` does both, so the handler needs no guard of its own; in HTML add `data-disabled-focusable` (the snippet's script) and in Alpine `x-lily-disabled-focusable`, with `aria-disabled="true"` and `aria-busy` while pending. Announce the outcome in a separate live region (index.md, "Pending (async) actions"; the "Actions and focus" example below)

## ARIA

- Implicit `button` role from `<button>` element
- `aria-pressed` for toggle button state (when provided)
- `aria-label` for screen reader text override
- `aria-disabled` from native disabled attribute

## Keyboard

- Tab: Focus the button
- Enter: Activate the button
- Space: Activate the button
- (All handled natively by `<button>` element)

## Props

- `type`: "button" | "submit" | "reset" (default: "button")
- `disabled`: boolean (default: false)
- `disabledFocusable`: boolean (default: false) -- how `disabled` disables (tasks.md P85-T15): with it, a disabled button stays focusable, rendering `aria-disabled="true"` instead of the native `disabled`, so a keyboard user reaches it and hears its name and description (a busy action, say); a click, Enter, Space or a form's implicit submission does nothing. Without `disabled` it changes nothing, so `disabled={busy} disabledFocusable` is an ordinary button again when `busy` ends. Svelte (P85-T15); React, Vue, Solid, Angular, Web Components (`disabled-focusable`), Blazor (`DisabledFocusable`) and Nunjucks (P96-T35); HTML (`data-disabled-focusable` and the snippet's script) and Alpine.js (`x-lily-disabled-focusable`), where the page sets `aria-disabled="true"` itself (P85-T15).
- `pressed`: boolean | undefined (default: undefined) -- toggle button state
- `label`: string (optional) -- accessible label override
- `onclick`: callback (optional) -- click handler
- `children`: slot -- button content
- `...restProps`: Any additional HTML attributes

## Styles

The headless component ships no CSS. When a Lily reference theme is loaded, `.button` exposes these component-scoped
variables; set one on a button or a containing scope without replacing the component rule:

| Variable                      | Default                 |
| ----------------------------- | ----------------------- |
| `--lily-button-background`    | `var(--lily-brand)`     |
| `--lily-button-color`         | `var(--lily-on-brand)`  |
| `--lily-button-border-radius` | `var(--lily-radius-md)` |

Density (the Roadmaps audit, 2026-12-16): the shared button rule also reads these, unset by default, with each theme's own
value as the fallback (2.5rem and 0.5rem 1rem in most themes), so a page, a form or a toolbar can set denser or roomier
buttons; `bin/check-theme` rule 27 keeps them. Keep `--lily-button-min-height` at 2.75rem or more under a coarse pointer
(WCAG 2.5.5).

Staff density (tasks.md P96-T6, P96-T34): inside `data-density="high"` the themes' shared "Staff density" section sets
these variables to a 2.5rem (40px) standard button, and a button that itself carries `data-density="high"` is a 2rem
(32px) compact action, so the two sit side by side in a header or a bar of pending changes. `data-density="higher"` makes
them 2rem and 1.75rem (32 and 28px), `data-density="highest"` 1.75rem and 1.5rem (28 and 24px, never below 24px).
`data-density="compact"` is a deprecated alias of `data-density="high"` until 1.0. Only the variables are set, so the
44px floor still applies under a coarse pointer and inside `data-target-size="enhanced"`, except inside
`data-density="highest"`, an opt-in for a stylus or a mouse on staff tools. The roomier levels raise every button:
`data-density="low"` to 44px, `"lower"` to 48px and `"lowest"` to 56px, with 1rem between buttons; `data-density="normal"`
brings back the theme's own button inside another level. Recipes: `recipes/button/staff-density.html` and
`recipes/button/density-levels.html`.

| Variable                       | Fallback               |
| ------------------------------ | ---------------------- |
| `--lily-button-min-height`     | the theme's min-height |
| `--lily-button-padding-block`  | the theme's padding    |
| `--lily-button-padding-inline` | the theme's padding    |
| `--lily-button-font-size`      | `1em`                  |

## Actions and focus example

The Roadmaps tracker's "Actions and focus" (tasks.md P96-T23) is a composition, not a new component:
`lily-design-system-svelte-headless/browser-tests/ActionsAndFocusFixture.svelte` (also the "Actions and focus" story) puts a
Button, a link styled as an action and an unstyled disclosure in standard, compact and icon-only sizes with leading and
trailing icons. A theme tells the variants apart by these hooks, and by nothing Lily adds:

| Variant                  | Hook                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Standard                 | `.button` (the themes' shared button rule)                                                                   |
| Compact                  | a consumer scope setting the `--lily-button-*` density variables above                                       |
| Secondary                | `data-variant="secondary"`, beside the one primary button                                                    |
| Warning                  | `data-variant="warning"`, for an action that destroys something; its words must say so too                   |
| Icon-only                | `.icon-button` (`IconButton`, named by `label`; the icon is `aria-hidden="true"`)                            |
| Leading or trailing icon | the `svg`'s place among the children; the button rule's inline-flex and gap space it, in either direction    |
| Link styled as an action | `.action-link` (an `<a>`: it goes somewhere, and has no disabled or busy state)                              |
| Unstyled disclosure      | `Expander`'s `.expander-trigger`, which the button rule does not match: it keeps the text's weight and wraps |
| Pending                  | `[aria-busy="true"][aria-disabled="true"]` (`disabledFocusable`), never `:disabled`                          |

`browser-tests/actions-and-focus.browser.ts` checks, in Chromium, Firefox and WebKit, that the pending action keeps focus
through a failed request and its retry and that a second Enter, Space or click while it is busy starts no second request,
then draws each variant under every reference theme. Known gap: no reference theme styles `.expander-trigger`, so it keeps
the browser's button font size and grey fill; the weight and wrapping are the text's, as the tracker asks.

## Acceptance Criteria

- [ ] Renders <button> element with class="button"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

### Disabled and look-alike controls

Use native `disabled` only on a native `<button>` that is genuinely unavailable. It removes the control from the tab order; do not use it for a pending action that should keep focus. `aria-disabled="true"` announces an unavailable state but does not suppress clicks, so the activation handler must still guard the action.

Do not style a non-button element to look and act like a button when a native button fits. A non-button needs `role="button"`, keyboard activation for Enter and Space, and a focusable tab stop; reproducing that contract is usually unnecessary risk. Links have no disabled state and should follow the link-component guidance instead.

## References

- Documentation: index.md
- CSS class: .button in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/button.html
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
