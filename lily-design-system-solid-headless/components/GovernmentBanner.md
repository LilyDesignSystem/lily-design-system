# GovernmentBanner

A banner that identifies a website as belonging to a government, with an expandable details panel explaining how to recognize an official site. Inspired by the USWDS Banner component. Renders an `<aside>` containing a header with the headline text and a toggle `<button>`, plus a details panel that is shown or hidden based on the `expanded` prop. The panel id is generated with Solid's createUniqueId() so the toggle's aria-controls reference is stable across renders.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, REQUIRED. aria-label for the banner section.
- `headerText` — string, REQUIRED. Top headline (e.g., "An official website...").
- `expanded` — boolean, optional. Controls the panel; leave it out and the banner opens itself.
- `defaultExpanded` — boolean, default false. Whether an uncontrolled banner starts open.
- `expandLabel` — string, REQUIRED. Toggle button text (e.g., "Here's how you know").
- `onToggle` — (expanded: boolean) => void, optional. Called with the new state when the toggle is pressed.
- `children` — JSX.Element, optional. Details panel content.
- `...restProps` — additional HTML attributes spread onto the `<aside>`.

## Usage

```tsx
<GovernmentBanner
  label="Official government website"
  headerText="An official website of the United States government"
  expandLabel="Here's how you know"
  expanded={open}
  onToggle={() => setOpen(!open)}
>
  …details content…
</GovernmentBanner>
```

## Accessibility

- `<aside>` identifies a complementary landmark
- aria-label on the section provides an accessible name
- aria-expanded on the toggle reflects the panel state
- aria-controls links the toggle to the panel id
- The details panel uses the native `hidden` attribute when collapsed

## Internationalization

- All user-facing strings (label, headerText, expandLabel, children) are consumer-supplied

## References

- USWDS Banner: https://designsystem.digital.gov/components/banner/
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
