# Tooltip

## Metadata

- Component: tooltip
- PascalCase: Tooltip
- Description: a small popup showing descriptive text on hover or focus
- Purpose: Names or explains a control briefly when the pointer rests on it or it has keyboard focus; it carries nothing the user needs to act.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .tooltip
- Interactive: yes

## Key Behaviors

- Renders a `<div popover="manual">` with `role="tooltip"`, always in the DOM; `display: none` while not visible
- Shown and hidden with the Popover API (the `hidden` attribute where it is missing)
- Supports two-way binding on the `visible` prop
- It renders its `label` and no children: put the trigger beside it, not inside it, and give the trigger `aria-describedby`
- With `triggerId`, the tooltip manages its own visibility: it shows on the trigger's pointer entry and keyboard focus, stays while the pointer is on the tooltip itself, hides when both are left, and Escape dismisses it until they are left and entered again (WCAG 1.4.13); a touch does not show it. The behaviour is `shared/tooltip-trigger.ts`
- Without `triggerId`, the consumer manages visibility, as before
- It does not set `aria-describedby` or any name on the trigger: the consumer does, so that a tooltip repeating the trigger's name can be left unlinked
- The `id` prop enables linking the tooltip to its trigger element via `aria-describedby`
- Spreads `restProps` onto the div element for consumer extensibility

## ARIA

- `role="tooltip"` -- identifies the element as a tooltip, a popup that displays a description for an element
- `id={id}` -- used with `aria-describedby` on the trigger element to create an accessible association between the trigger and the tooltip

## Keyboard

- Escape: with `triggerId`, hides a showing tooltip and is spent on it, so a surrounding dialog or drawer stays open until the next Escape. Without `triggerId`, the consumer hides it
- Tab: with `triggerId`, focusing the trigger by keyboard shows it and leaving the trigger hides it
- The tooltip itself does not receive focus; it is a supplementary description for another element

## Props

- `label`: string (required) -- the tooltip text content
- `visible`: boolean (default: false) -- bindable boolean controlling whether the tooltip is shown; with `triggerId` the component sets it, and in React and Solid, and in Angular, Web Components and Blazor, it is not read
- `trigger`: HTMLElement (default: undefined) -- the trigger element itself, for one with no id, in a portal or a shadow root, or bound with `bind:this`; it wins over `triggerId` and behaves the same (tasks.md P85-T10). In React, Vue, Solid and Angular it is a prop, in Web Components a property, and in Blazor a function that returns the `ElementReference`; HTML, Nunjucks and Alpine.js take the id. A tooltip showing when its trigger is taken away hides
- `triggerId`: string (default: undefined) -- id of the trigger element, which must be in the document when the tooltip is. Web Components: `trigger-id`. Nunjucks: the `trigger` param, wired by `autoInit()` from `components/tooltip/tooltip.js`. HTML: `data-lily-tooltip-trigger` on the tooltip. Alpine: `x-data="lilyTooltip()"` does it
- Delay: with `triggerId` it shows at once and hides 100 ms after the pointer leaves, time to cross to the tooltip; both are fixed
- `id`: string (default: undefined) -- optional id for linking to a trigger element via `aria-describedby`
- `...restProps`: unknown -- additional attributes spread onto the tooltip div

## Native platform

- Decision: native
- Uses: div role="tooltip" popover="manual" shown from the visible state
- Could use: CSS anchor positioning (consumer sets position-anchor); popover="hint" and interestfor later
- Notes: P16-T4 (2026-10-31): in Svelte, React, Vue, HTML, Alpine and Web Components, and Angular and Blazor, always rendered with popover="manual". Nunjucks keeps the hidden attribute: its macros render the state on the server and have no script to call showPopover(), and a manual popover cannot be open in server-rendered HTML. Always rendered with popover="manual" and opened by the state through Popover/popover.ts, with the hidden attribute where the Popover API is missing (jsdom, older engines). Top layer removes z-index and overflow clipping; Escape and light dismiss stay the consumer's. interestfor is Chromium-only (Chrome 142; Firefox and Safari none in MDN BCD 2026-10-29) and popover="hint" is not Baseline, so hover and focus stay hand-rolled for now (WCAG 1.4.13 hoverable/dismissable); P67-T1 (2026-12-05) moved that hand-rolled part into the component, as the optional triggerId.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="tooltip"
- [ ] Has role="tooltip"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- The reference themes give an anchored tooltip `max-width: calc(100vw - 1rem)` on a content box, so with its padding a long
  label is wider than a 320px viewport and, with no fallback position that fits, runs off the edge (Chromium, Firefox and
  WebKit, 2026-12-17). Until the themes size it as a border box, `.tooltip { box-sizing: border-box; }` in the consumer's
  CSS keeps it whole; `browser-tests/popup-placement-edge.browser.ts` pins both (tasks.md P96-T26). Without anchor
  positioning it is whole but not beside its trigger. Hovering across the gap onto it and Escape with focus kept on the
  trigger hold in every engine.

## References

- Documentation: index.md
- CSS class: .tooltip in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/tooltip.html
- WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
- MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby

## Styles

- Width (2026-12-17, tasks.md P96-T24): an anchored tooltip is `box-sizing: border-box` in every reference theme, so its
  `max-width: calc(100vw - 1rem)` counts its padding and border and a long label stays whole inside a 320px viewport.
