# Expander

## Metadata

- Component: expander
- PascalCase: Expander
- Description: a control that expands to reveal more content
- Purpose: Shows or hides extra content with a toggle button. Use collapsible for the native details element.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .expander
- Interactive: yes

## Key Behaviors

- Renders a `<div>` wrapper containing a `<button>` toggle and a conditional content region
- The button uses `aria-expanded` and `aria-controls` to communicate state to assistive technologies
- The content region uses `role="region"` with `aria-label` matching the button label
- A unique `contentId` is generated for the `aria-controls`/`id` link (`$props.id()` in Svelte, `useId` in React and Vue)
- Focus follows the region (tasks.md P85-T7): closing it with focus inside returns focus to the button, since the region is unmounted (or hidden) and focus would otherwise fall to the page; `focusOnOpen` moves focus to the first control in the region on opening. The first render never moves focus
- Supports two-way binding on the `expanded` prop
- Content is conditionally rendered with conditional rendering, removing it from the DOM when collapsed
- Uses slot for the `children` prop

## ARIA

- `aria-expanded={expanded}` -- on the button, indicates whether the controlled content is currently visible
- `aria-controls={contentId}` -- on the button, references the id of the expandable content region, only while it is mounted: where the region is unmounted when collapsed (Svelte, React, Vue, Solid, Angular, Blazor), a collapsed button has no `aria-controls`, which would name nothing (tasks.md P85-T7). Web Components, HTML, Alpine and Nunjucks keep the region in the page with `hidden`, so their reference stays valid
- `role="region"` -- on the content container, identifies the expandable area as a landmark region
- `aria-label={label}` -- on the content region, provides an accessible name for the region

## Keyboard

- Enter: Toggles the expander open/closed when the button has focus (native button behavior)
- Space: Toggles the expander open/closed when the button has focus (native button behavior)
- Tab: Moves focus to/from the toggle button

## Props

- `label`: string (required) -- button text and accessible name for both the button and the content region
- `expanded`: boolean (default: false) -- bindable boolean controlling whether the content is visible
- `focusOnOpen`: boolean (default: false) -- on opening, move focus to the first control in the region (`focus-on-open` in Web Components, `FocusOnOpen` in Blazor)
- `trigger`: snippet (optional) -- the button's content in place of `label` (a translated summary, a count, a decorative chevron); phrasing content only, and its text names the button (tasks.md P85-T7)
- `actions`: snippet (optional) -- controls beside the button, never inside it, in `.expander-actions` (stable sub-class) between the button and the region
- `region`: boolean (default: true) -- whether the content is a labelled `role="region"`; set false when the content names itself (a fieldset with a legend), so the name is not announced twice. The content keeps its id for `aria-controls` either way
- `trigger`, `actions`, `region` across catalogs: snippets in Svelte, props in React and Solid, slots in Vue, `<ng-template #trigger>` and `#actions` in Angular, `slot="trigger"` and `slot="actions"` in Web Components, `Trigger`, `Actions` and `Region` in Blazor; in HTML, Nunjucks and Alpine.js, write the markup yourself
- Sub-classes (stable): `.expander-trigger` on the button and `.expander-content` on the content, besides `.expander-actions`
- `children`: slot (required) -- expandable content rendered when expanded is true
- `...restProps`: unknown -- additional attributes spread onto the outer `<div>` wrapper
- Closing (fixed): only its button (or the consumer's `expanded`) closes it; Escape and a click outside do not.

## Native platform

- Decision: hand-rolled because the panel is a labelled region removed from the DOM while closed and the trigger is a plain <button>; use details for the native version
- Uses: native <button aria-expanded aria-controls>; panel unmounted when closed
- Could use: <details>/<summary>
- Notes: Documented sibling of details.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="expander"
- [ ] Has aria-label attribute
- [ ] Has role="region"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .expander in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/expander.html
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

## Styles

- Trigger (2026-12-17, tasks.md P96-T24): every reference theme draws `.expander-trigger` as a text disclosure: the page's
  font (not the browser's 13.33px button font), no fill or border, the link colour underlined, at least 24px high, and a
  2px ring in `--lily-focus-ring` (with `--lily-focus-ring-inner` beneath it where a theme sets one).
