# GovernmentIdentifier

An identifier section anchoring a government site, including the parent agency logo, agency name, optional description, and a region of required links. Inspired by the USWDS Identifier component. Renders a `<section>` with two regions: a masthead and a nested `<nav>` for required links. The agency logo (`<img>`) is rendered only when `logoUrl` is provided. The agency name is wrapped in `<a>` only when `agencyHref` is provided.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, REQUIRED. aria-label for the section and nav.
- `agencyName` — string, REQUIRED. Parent agency name.
- `agencyHref` — string, optional. Link to the agency's site.
- `logoUrl` — string, optional. Agency logo image src.
- `logoAlt` — string, optional. Logo alt text.
- `description` — string, optional. Agency description text.
- `children` — JSX.Element, optional. Required-links list/nav content.
- `...restProps` — additional HTML attributes spread onto the `<section>`.

## Usage

```tsx
<GovernmentIdentifier
  label="Agency identifier"
  agencyName="An official website of the General Services Administration"
  agencyHref="https://gsa.gov"
  logoUrl="/gsa-logo.svg"
  logoAlt="GSA logo"
>
  <ul>
    <li>
      <a href="/about">About</a>
    </li>
  </ul>
</GovernmentIdentifier>
```

## Accessibility

- `<section>` with aria-label provides a region landmark
- Nested `<nav>` with aria-label identifies the required links
- Logo image renders alt text from logoAlt

## Internationalization

- All user-facing text is consumer-supplied via props

## References

- USWDS Identifier: https://designsystem.digital.gov/components/identifier/
