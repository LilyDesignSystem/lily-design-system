# CookieBanner

## Metadata

- Component: cookie-banner
- PascalCase: CookieBanner
- Description: a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice
- Purpose: Asks a visitor once whether the service may set cookies it does not need to work, with accepting and rejecting equally easy, and confirms the answer where the question was.
- Status: experimental — added 2026-12-09; not yet exercised with a screen reader
- HTML tag: <section>
- CSS class: .cookie-banner
- Interactive: yes

## Key Behaviors

- Renders a `<section>` with `cookie-banner-question` (the consumer's question and the two buttons in `cookie-banner-actions`), `cookie-banner-accepted`, `cookie-banner-rejected` and, with `hideLabel`, `cookie-banner-hide`
- Choosing sets `decision`, calls `onDecision`, hides the question and shows and focuses the matching confirmation
- Accept and reject are the same element with the same weight, so rejecting is as easy as accepting
- Stores nothing and sets no cookie: saving the choice and loading scripts are the service's

## ARIA

- A `<section>` named by `label`, so it is a region landmark a screen reader can find
- Two native buttons of equal weight; neither is preselected
- After a choice the question is hidden and the confirmation takes focus (`tabindex="-1"`), so it is read at once without a live region
- `data-decision` on the root for CSS

## Keyboard

- Tab: move to the accept and reject buttons, and to any link in the question
- Enter or Space: choose; focus moves to the confirmation, which is read out
- Tab, then Enter or Space: hide the banner, when `hideLabel` is given

## Props

- `label`: string (required) -- the region's name, such as "Cookies on Example Service"
- `acceptLabel`: string (required) -- the accept button's text, such as "Accept additional cookies"
- `rejectLabel`: string (required) -- the reject button's text, such as "Reject additional cookies"
- `decision`: `"accepted"` | `"rejected"` | undefined (bindable) -- the choice made in this banner; set it and the banner shows that confirmation
- `onDecision`: callback (optional) -- called with `"accepted"` or `"rejected"` when the person chooses. Web Components and HTML: also a `decision` event. Angular: the `decisionChange` output. Blazor: `DecisionChanged`
- `hideLabel`: string (optional) -- after a choice, a button with this text hides the banner
- `hidden`: boolean (default: false, bindable) -- the banner is hidden
- `children`: slot (required) -- the question: a heading and what the cookies are for
- `accepted`: slot (optional) -- shown, and focused, after accepting. Web Components: a child with the `accepted` attribute. Angular: `[accepted]`. Nunjucks: `acceptedHtml`
- `rejected`: slot (optional) -- shown, and focused, after rejecting. Web Components: a child with the `rejected` attribute. Angular: `[rejected]`. Nunjucks: `rejectedHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<section>`

## Acceptance Criteria

- [ ] Renders a `<section>` with class="cookie-banner", named by `label`
- [ ] Accept and reject are native buttons of equal weight
- [ ] A choice shows and focuses its confirmation; hide hides the banner
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Hiding the banner removes the element that has focus, so focus returns to the start of the page; put the banner first in the page so that is where the person was.
- One question with two answers. A page of per-purpose choices (analytics, marketing) is the service's own form, built from `checkbox-group` or `radio-group`.

### Disabled controls

The accept and reject buttons are never disabled: a choice is always possible. Do not set `disabled` or `aria-disabled` on them.

## References

- Documentation: index.md
- CSS class: .cookie-banner in css-style-sheet-template.css
- GOV.UK Design System, "Cookie banner": https://design-system.service.gov.uk/components/cookie-banner/
- NHS digital service manual, "Cookie banner"
- UK ICO and European Data Protection Board guidance: rejecting must be as easy as accepting
