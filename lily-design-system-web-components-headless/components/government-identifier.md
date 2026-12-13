# GovernmentIdentifier

An identifier section naming the parent agency of a government website: a `<section>` landmark with an optional logo, the REQUIRED agency name, an optional description, and a nested `<nav>` of required links (the consumer's children). Inspired by the USWDS Identifier component.

- Element: `<lily-government-identifier>`

## Usage

From the Storybook story, `components/government-identifier.stories.ts`.

```html
<lily-government-identifier
  label="Agency identifier"
  agency-name="Example Agency"
  agency-href="https://example.gov"
  description="An official website of the Example Agency."
  ><ul>
    <li><a href="/about">About</a></li>
    <li><a href="/accessibility">Accessibility</a></li>
    <li><a href="/foia">FOIA requests</a></li>
  </ul></lily-government-identifier
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the section (and, matching the canonical contract, reused as the inner nav's aria-label too).
- `agency-name` — REQUIRED. Parent agency name.
- `agency-href` — optional. When present, the agency name is wrapped in an `<a>`; otherwise a `<span>`.
- `logo-url` — optional. When present, renders an `<img class="government-identifier-logo">`.
- `logo-alt` — optional, default "".
- `description` — optional. Rendered in `<p class="government-identifier-description">`.
- `...rest` — spread onto the `<section>`.

The nested `<nav class="government-identifier-links">` is rendered only when the consumer supplied children (the required-links list), matching the canonical contract's `{#if children}` guard.

## References

- `components/government-identifier/index.md` (canonical contract)
- US Web Design System Identifier: https://designsystem.digital.gov/components/identifier/
- WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region
