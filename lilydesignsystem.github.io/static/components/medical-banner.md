# Medical Banner

MedicalBanner is a headless component for displaying prominent medical information messages at the top of a page. It renders as a `<div role="region" aria-live="polite">` with `data-context="medical"` and supports optional dismiss functionality. It follows the same pattern as Banner but is specifically intended for clinical and medical contexts.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This component is useful for patient alerts, clinical notifications, medical record summaries, and health-related announcements in electronic health record systems and clinical interfaces.

## Implementation Notes

- Renders as `<div role="region" aria-live="polite">` for screen reader announcements
- Uses reactive state to track visibility; dismissing sets `visible` to `false`
- Dismissible banners render a `<button type="button">` with a configurable `aria-label`
- `data-type` attribute exposes the variant (info, success, warning, error) for consumer CSS
- `data-context="medical"` attribute distinguishes this as a medical banner
- Uses `children` slot for flexible banner content rendering
- Spreads `...restProps` on the root `<div>` element for consumer extensibility

## Props

- `label`: string (required) -- accessible name for the banner via `aria-label`
- `type`: `"info"` | `"success"` | `"warning"` | `"error"` (default: `"info"`) -- banner variant
- `dismissible`: boolean (default: `false`) -- whether the banner can be dismissed
- `onclose`: `() => void` (optional) -- callback invoked when the banner is dismissed
- `closeLabel`: string (optional) -- accessible label for the dismiss button
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (required) -- the banner content
- `...restProps`: unknown -- additional attributes spread onto the root `<div>`

## Usage

```html
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>Sarah Mitchell</strong> | NHS number:
    <EnglandNationalHealthServiceNumberView value="9434765919" /> | Born:
    <time datetime="1984-03-15">15 March 1984</time>
  </MedicalBannerBox>
  <MedicalBannerBoxForDanger label="Allergies and reactions">
    Allergies: Penicillin, Latex
  </MedicalBannerBoxForDanger>
  <MedicalBannerBoxForAdvice label="Care team">
    GP: Dr James Lee | Next appointment: 22 April 2025
  </MedicalBannerBoxForAdvice>
</MedicalBanner>
```

```html
<MedicalBanner
  label="Clinical notice"
  type="warning"
  dismissible
  closeLabel="Dismiss"
>
  Patient has pending lab results requiring urgent review.
</MedicalBanner>
```

## Keyboard Interactions

- Tab: Focus the dismiss button (when `dismissible` is `true`)
- Enter/Space: Activate the dismiss button to hide the banner

## ARIA

- `role="region"` -- establishes the banner as a landmark region
- `aria-live="polite"` -- ensures screen readers announce banner content
- `aria-label={label}` -- provides accessible name for the banner
- `aria-label={closeLabel}` -- provides accessible name for the dismiss button

## Composition

MedicalBanner can contain MedicalBannerBox for horizontal layout:

```html
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <span>Patient: John Smith</span>
    <span>NHS number: <EnglandNationalHealthServiceNumberView value="9434765870" /></span>
  </MedicalBannerBox>
</MedicalBanner>
```

The same banner elsewhere uses that country's identifier component and its own date format; in Australia:

```html
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>Mia Nguyen</strong> | IHI:
    <AustraliaIndividualHealthcareIdentifierView value="8003608166690503" /> | Born:
    <time datetime="1991-07-04">4 July 1991</time>
  </MedicalBannerBox>
</MedicalBanner>
```

The identifier is the region-specific part: Lily has a `-view` component for 82 national identifier types (see
the `spec/national-identifiers` topic); format the date with `Intl.DateTimeFormat` in the
patient's locale and keep the ISO date in `datetime`.

## When to Use

- Use at the top of a clinical page to display critical patient identification and medical summary information
- Use in electronic health record systems where clinicians need quick access to patient context
- Use to present patient demographics, identifiers, and key clinical data in a persistent banner
- Use when medical context needs to be conveyed to assistive technologies via `data-context="medical"`
- Use as the parent container for MedicalBannerBox, MedicalBannerBoxForDanger, and MedicalBannerBoxForAdvice

## When Not to Use

- Do not use for non-medical applications -- use Banner instead
- Do not use for alerts or warnings about clinical conditions -- use Alert, WarningCallout, or CareCard
- Do not use for transient clinical notifications -- use Notification or Toast

## Headless

This component provides `role="region"` with `aria-live="polite"`, `data-type` for variants, `data-context="medical"`, optional dismiss button, and visibility state management. The consumer is responsible for all CSS.

## Styles

The consumer provides all CSS styling. The component renders with a `.medical-banner` class for targeting. No default styles are included -- this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `medical-banner`
- Verify `role="region"` and `aria-live="polite"` are present
- Verify `data-context="medical"` is present
- Verify `aria-label` is set from the `label` prop
- Verify dismiss functionality works when `dismissible` is true
- Verify keyboard interactions work correctly

## Patient banner

A documented composition, not a component. A labelled section holding a `dl` of consumer-supplied items (name, date of birth, identifier, gender, adverse reactions):

```html
<section
  aria-label="{consumer string}"
  class="patient-banner"
>
  <dl>
    <div>
      <dt>{name label}</dt>
      <dd>{name}</dd>
    </div>
    <div>
      <dt>{date of birth label}</dt>
      <dd><time datetime="1980-02-03">{formatted}</time></dd>
    </div>
    <div>
      <dt>{identifier label}</dt>
      <dd><EnglandNationalHealthServiceNumberView value="..." /></dd>
    </div>
    <div>
      <dt>{gender label}</dt>
      <dd>{gender}</dd>
    </div>
    <div>
      <dt>{adverse reactions label}</dt>
      <dd>{adverse reactions}</dd>
    </div>
  </dl>
</section>
```

Rules (P27-T8, [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) item 7):

- The `aria-label` and every `dt` and `dd` string come from the consumer. Lily supplies no English.
- **Two identifiers.** Show at least two, such as the name with the date of birth, and the national identifier with its `-view`
  component (for example `england-national-health-service-number-view`), so grouping and normalization stay consistent (The
  Joint Commission, Quick Safety 45).
- **Never truncated.** No field is ever truncated, clipped or hidden at a narrow width: wrap instead. This is a patient-safety
  rule, and allergies stay visible at every width.
- **Allergies are never blank.** Show them with `allergy-record-list`, whose required `status` tells "no known allergies" apart from
  "not recorded" and "unavailable".
- **Age beside the date of birth.** Use `age-view` with `ageParts()`, so an infant's age reads in weeks and days.
- **A missing value is words.** Show the consumer's text ("Not known"), never `?`, `-` or an empty cell.
- **The name to use and pronouns, when the consumer has them.** Show the name the patient wants used (FHIR `HumanName.use`
  `usual`) and their pronouns as their own labelled fields, beside the legal name, never instead of it: identification still
  uses the legal name. Both are the consumer's recorded text, never inferred from sex or gender, and absent when not recorded.
- **A deceased patient is said in words.** Put `data-deceased="true"` on the section for the theme, and a visible line of text
  ("Deceased"); never colour or pattern alone. Show the date of death and the age at death.
- It is not named `patient-header` because Lily's suffix table maps `-header` to `<header>`, which would be wrong for a labelled
  `<section>` that is not page chrome. If the composition proves awkward in the example apps, a `patient-banner` component (root
  `<section>`) is the candidate.
- Example: `/patient-banner` in the SvelteKit examples app, with `e2e/patient-banner.spec.ts` checking every field at 320px.

## Advice

- **Designers**: Use distinct styling for medical banners to differentiate them from generic site banners. Follow the clinical colour scheme of the health service you build for (NHS blue in England, say).
- **Developers**: Always provide a meaningful `label` prop. Use `data-context="medical"` in CSS selectors for medical-specific styling.

## Domain Knowledge

Medical banners in clinical systems display patient-specific information, clinical alerts, and health record summaries. They must be highly accessible as they convey critical information to clinicians.

## Related components

- `announcement-banner` — a banner highlighting important messages for all users
- `banner` — a prominent message bar across the top of a page
- `banner-box` — a banner box that is inside a banner component, using flexbox horizontal
- `government-banner` — a banner identifying a website as belonging to a government, with an expandable details panel
- `medical-banner-box` — a medical banner box that is inside a medical-banner component, using flexbox horizontal, with medical information
- `medical-banner-box-for-advice` — a medical record banner box for advice information e.g. contacts, contexts, plans, etc.

## Known limitations

None known.

## References

- Parent pattern: Banner
- NHS UK Design System: https://service-manual.nhs.uk/design-system

---

Lily™ and Lily Design System™ are trademarks.
