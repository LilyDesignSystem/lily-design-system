# MedicalBanner

## Metadata

- Component: medical-banner
- PascalCase: MedicalBanner
- Description: a prominent message bar across the top of a page, with medical information
- Purpose: Keeps the most important clinical facts, such as the patient and their alerts, at the top of a page.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .medical-banner
- Interactive: yes

## Key Behaviors

- Renders as `<div role="region" aria-live="polite">` for screen reader announcements
- Uses reactive state to track visibility; dismissing sets `visible` to `false`
- Dismissible banners render a `<button type="button">` with a configurable `aria-label`
- `data-type` attribute exposes the variant (info, success, warning, error) for consumer CSS
- `data-context="medical"` attribute distinguishes this as a medical banner
- The `dismiss()` function sets visibility to false and calls the `onclose` callback
- Uses `children` slot for flexible banner content rendering
- Spreads `...restProps` on the root `<div>` element for consumer extensibility
- Entire banner is conditionally rendered based on visibility state
- No hardcoded user-facing strings; all text comes through props and children

## ARIA

- `role="region"` -- establishes the banner as a landmark region for assistive technology navigation
- `aria-live="polite"` -- ensures screen readers announce banner content without interrupting the current reading
- `aria-label={closeLabel}` -- provides the accessible name for the dismiss button when present

## Keyboard

- Tab: Focus the dismiss button (when `dismissible` is `true`)
- Enter/Space: Activate the dismiss button to hide the banner

## Props

- `label`: string (required) -- accessible name for the banner via `aria-label`
- `type`: `"info"` | `"success"` | `"warning"` | `"error"` (default: `"info"`) -- banner variant for semantic meaning, exposed as `data-type`
- `dismissible`: boolean (default: `false`) -- whether the banner can be dismissed
- `onclose`: `() => void` (optional) -- callback invoked when the banner is dismissed
- `closeLabel`: string (optional) -- accessible label for the dismiss button via `aria-label`
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (required) -- the banner content
- `...restProps`: unknown -- additional attributes spread onto the root `<div>` element
- Closing (`dismissible`, default false): the dismiss button hides the banner and calls `onclose`; without it nothing closes.

## Patient banner (composition)

Not a component: a `<section aria-label={consumer string}>` holding a `<dl>` of consumer-supplied items (name, date of birth, identifier, gender, adverse reactions). Rules: no English from Lily; no field is ever truncated or hidden at a narrow width (wrap); show the identifier with its national identifier `-view` component (e.g. `england-national-health-service-number-view`). Not named `patient-header` because the suffix table maps `-header` to `<header>`. See index.md.

## Acceptance Criteria

- [ ] Renders <div> element with class="medical-banner"
- [ ] Has role="region" and aria-live="polite"
- [ ] Has data-context="medical"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .medical-banner in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/medical-banner.html
- Parent pattern: Banner
