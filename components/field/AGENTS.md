# Field

## Metadata

- Component: field
- PascalCase: Field
- Description: a form field wrapper with label, input, and error message
- Purpose: Wraps one form control with its label, hint and error message and links them, so the control has one accessible name and the guidance and the error are read with it.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .field
- Interactive: no

## Key Behaviors

- Renders a `<div>` wrapper containing a `<label>`, consumer-provided children, optional description `<p>`, and optional error `<p>`
- Auto-generates a unique ID using derived value if `inputId` is not provided
- Derives `descId` and `errorId` from the field ID for ARIA linking
- The `<label>` uses `for={fieldId}` to link to the consumer's input element
- Required marker: Svelte renders none of its own; the consumer's `requiredText` (or `optionalText` on a field that is not required) follows the label and is read with it (the Roadmaps audit, 2026-12-16). The other catalogs still render an `aria-hidden` asterisk until they follow
- The error paragraph is static text named by the control's `aria-describedby`, not `role="alert"`: several fields failing at once would each interrupt a screen reader; on submit the `error-summary` takes focus and is read (P86-T3; Svelte done 2026-12-15, the other catalogs follow)
- Sets `data-required` attribute on the wrapper div when `required` is true, and `data-invalid` while an error is shown
- `errorPrefix` ("Error:", "Gwall:") is read before the error, in its own `field-error-prefix` span that the reference themes hide visually; it is part of the error's text, so a screen reader hears it through `aria-describedby` (P86-T10; Svelte done 2026-12-15, the other catalogs follow)
- `errorPosition="before"` places the error between the description and the control; the default is after the control
- `describedBy` adds ids from outside the field, such as a character counter, after the description and the error
- Links itself (tasks.md P96-T46; every web catalog since 2026-12-17): the control whose id the label points at, anywhere inside the field (a native input, select or textarea, or a Lily component's inner control such as `Combobox`'s input by its `inputId`), gets the description and error ids first in its `aria-describedby`, followed by any ids the consumer put there, and `aria-invalid="true"` while an error is shown; the field takes back only its own ids and its own `aria-invalid`. A MutationObserver on the field keeps the link when the control is swapped or its attribute is rewritten, and goes with the field. This is `shared/field-control.ts`, set in the browser; for server-rendered HTML that has the attributes before any script runs, also spread the ids the field passes to its children. `as="fieldset"` describes the fieldset instead. Vue, Solid, Angular and Web Components (`lib/field-control.ts`, ids `{id}-description` there) use the module as Svelte and React do; Blazor through `Field.razor.js` (not under static rendering). HTML, Alpine (`x-data="lilyField"`) and Nunjucks (`field/field.js`, `linkFieldMarkup`) have no description or error props, so the field reads its own markup: the control its `<label for>` names, each `.field-description` or `.hint` and each `.field-error` or `.error-message` with an id that is not `hidden`, and the link follows an error shown or hidden

## ARIA

- `<label for={fieldId}>` -- links the visible label to the input element
- `aria-describedby` on the control -- the description and the error shown, set on the control by the component and merged with the consumer's ids (every web catalog, P96-T46), and passed to the children too (Svelte: `children({ id, describedBy, invalid })`) for server-rendered HTML
- `aria-invalid="true"` on the control -- while an error is shown (every web catalog sets it, P96-T46)
- `aria-hidden="true"` -- on the required asterisk in the catalogs that still render one (not Svelte)
- `data-required`, `data-invalid` -- data attributes on the wrapper for consumer CSS styling

## Sub-classes

- `field-label` -- the `<label>`
- `field-description` -- the description `<p>`
- `field-error` -- the error `<p>`
- `field-error-prefix` -- the prefix inside the error, visually hidden by the reference themes

## Keyboard

- No keyboard interactions — this is a passive element

## Props

- `label`: string (required) -- visible label text
- `description`: string (default: undefined) -- helper text displayed below the label
- `error`: string (default: undefined) -- error message, after the control unless `errorPosition` is "before"
- `errorPrefix`: string (default: undefined) -- words read before the error, in the consumer's language
- `errorPosition`: "before" | "after" (default: "after") -- where the error sits
- `describedBy`: string (default: undefined) -- more ids that describe the control, read after the description and the error
- `required`: boolean (default: false) -- whether the field is required; sets `data-required` (Svelte adds no asterisk; the other catalogs still do)
- `requiredText`: string (optional) -- your words after the label of a required field, such as "(required)", in a `field-required` span, read with the label (Svelte first)
- `optionalText`: string (optional) -- your words after the label of a field that is not required, such as "(optional)", in a `field-optional` span (Svelte first)
- `as`: "div" | "fieldset" (default: "div") -- `"fieldset"` for a group of controls: the root is a `<fieldset>`, the label its `<legend>`, and the description and error describe the fieldset instead of each control (Svelte first)
- `inputId`: string (default: undefined) -- ID of the input to link the label to; auto-generated if omitted
- `children`: slot (required) -- form control (input, select, text-area-input, etc.). Svelte passes it `{ id, describedBy, invalid }`; give the control the `id`, and Field links the rest (spread `describedBy` and `invalid` as well only for server-rendered HTML)

## Mobile

Decisions: [mobile/components-mobile.tsv](../../mobile/components-mobile.tsv) (`lily` on both). Tests: `lily-design-system-swift/Tests/LilyUITests`, `lily-design-system-kotlin/lily-compose/src/test`.

- Apple: `Field(label:description:error:required:requiredLabel:control:)` in `LilyUI`. The label becomes the control's accessibility label and the error, description and `requiredLabel` its hint (joined by line breaks); the visible copies are hidden, so VoiceOver stops once. A new error is announced assertively. Style: `FieldStyle`, `.fieldStyle(_:)`.
- Android: `Field(label, description, error, required, requiredLabel) { modifier -> … }` in `lily-compose`. The control receives a `Modifier` carrying its spoken name and `error(...)` semantics; apply it to the control. The visible copies are hidden from TalkBack.

## Acceptance Criteria

- [ ] Renders <div> element with class="field"
- [ ] The error has no role="alert"; the control's aria-describedby names it
- [ ] A control given only the id gets the description and error ids, after none of the consumer's are lost, and aria-invalid="true" with an error
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .field in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/field.html
- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21
