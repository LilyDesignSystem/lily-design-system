# Alert

## Metadata

- Component: alert
- PascalCase: Alert
- Description: a status message for important information or feedback
- Purpose: Gives feedback the user must hear now about what they just did, such as a failed save, so they can act on it. It is announced at once by a screen reader; use a notification when it can wait.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .alert
- Interactive: no

## Key Behaviors

- Uses `role="alert"` with `aria-live="assertive"` by default for immediate screen reader announcements
- Supports `role="status"` with `aria-live="polite"` for less urgent messages
- `aria-atomic="true"` ensures the entire alert is re-read when content changes
- `data-type` attribute exposes severity type for CSS styling by consumers
- Heading rendered as `<p><strong>` for semantic emphasis without assuming heading level, or as `<h1>`…`<h6 class="alert-heading">` when `headingLevel` asks for one (a first-load panel that is the page's heading; tasks.md P85-T7)
- Actions, such as a retry button, follow the message in `<div class="alert-actions">`; the reference themes put them beside the message and under it when the alert is narrower than 30rem
- Optional parts the consumer writes in the children are found by class, never by element type: `.alert-icon` (a decorative `aria-hidden` svg or img) and `.alert-dismiss` (a `<button>` with an accessible name from the consumer). Every other child is the message (tasks.md P96-T8)
- The `live` prop can override the default aria-live value derived from the role

## ARIA

- `role="alert"` or `role="status"` for live region semantics
- `aria-live="assertive"` (default for alert role) or `aria-live="polite"` (default for status role)
- `aria-atomic="true"` ensures the entire region is re-announced on any change

## Keyboard

- None -- alerts are passive announcements, not interactive elements

## Props

- `type`: "info" | "success" | "warning" | "error" (default: "info") -- severity type
- `heading`: string (optional) -- heading text for the alert
- `headingLevel`: 1 to 6 (optional) -- render the heading as that heading element with class `alert-heading`; without it, `<p><strong>` (`heading-level` in Web Components, `HeadingLevel` in Blazor; in HTML and Alpine write the heading yourself)
- `actions`: slot (optional) -- actions after the message, in `<div class="alert-actions">` (`Actions` in Blazor, `actionsHtml` in Nunjucks, content marked `actions` with `hasActions` in Angular; in Web Components, HTML and Alpine write the `alert-actions` element yourself)
- `role`: "alert" | "status" (default: "alert") -- ARIA role
- `live`: "assertive" | "polite" | "off" (optional) -- override for aria-live politeness. `null` (`"none"` in Web Components, Blazor and Nunjucks; leave `aria-live` out in HTML and Alpine.js) keeps the role and renders no `aria-live`, so a modal manager can hide the region (tasks.md P85-T5). An empty alert has no text at all, not even whitespace, so a note added later is announced.
- `atomic`: boolean (default: `true`) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed
- `children`: slot (required) -- the alert content
- `...restProps`: Any additional HTML attributes spread onto the `<div>`

## Styles

The headless component ships no CSS. A Lily reference theme exposes these variables on `.alert`; severity continues to
control the accent rail and tinted background through `data-type`.

| Variable                     | Default                 |
| ---------------------------- | ----------------------- |
| `--lily-alert-color`         | `var(--lily-text)`      |
| `--lily-alert-border-color`  | `var(--lily-border)`    |
| `--lily-alert-border-radius` | `var(--lily-radius-md)` |

Layout (every reference theme's shared "Alert layout" section, tasks.md P96-T8): the alert is a grid and an
`inline-size` container named `lily-alert`. `.alert-icon` sits at the start beside the first line, then the heading
and the message in one column, then `.alert-actions`, then `.alert-dismiss` at the end of the first line. A part
that is left out takes no room: its column exists only when the part does, and the space between parts is their own
margin. When the alert itself is narrower than 30rem the actions move under the message. Recipes:
`recipes/alert/error-with-retry.html`, `recipes/alert/inline-message.html`. Known limitations: a container's width does
not follow its content, so an alert in a shrink-to-fit parent (an inline-block, a flex row item without a size) needs a
width from the consumer; and a message whose parts are more than nine elements followed by bare text should wrap its
text in an element such as `<p>`.

## Mobile

Decisions: [mobile/components-mobile.tsv](../../mobile/components-mobile.tsv) (`lily` on both). Tests: `lily-design-system-swift/Tests/LilyUITests`, `lily-design-system-kotlin/lily-compose/src/test`.

- Apple: `LilyAlert(kind:heading:message:politeness:)` in `LilyUI` (named `LilyAlert` because SwiftUI has `Alert`). Announced on appear and when the message changes: `.assertive` posts a high-priority announcement, `.polite` a default one, `.off` none. `kind` goes to the style, never spoken. Style: `LilyAlertStyle`.
- Android: `LilyAlert(message, kind, heading, politeness)` in `lily-compose`: a live region, `Assertive` by default, `Polite`, or none for `Off`; one TalkBack stop.

## Acceptance Criteria

- [ ] Renders <div> element with class="alert"
- [ ] Has role="alert"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .alert in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/alert.html
- WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
- WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert
- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
