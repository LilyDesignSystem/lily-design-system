# TransferList

## Metadata

- Component: transfer-list
- PascalCase: TransferList
- Description: a dual list box for moving items between two lists
- Purpose: Moves items between two lists, such as available and chosen.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .transfer-list
- Interactive: yes

## Key Behaviors

- Renders <div class="transfer-list" role="group"> as container
- label prop is REQUIRED and applied as aria-label on the group
- Source content rendered inside <section class="transfer-list-source" aria-label={sourceLabel}>
- Target content rendered inside <section class="transfer-list-target" aria-label={targetLabel}>
- Optional actions content rendered inside <div class="transfer-list-actions">
- sourceLabel and targetLabel are REQUIRED

## ARIA

- role="group" on container with aria-label from label prop
- Each <section> has aria-label from sourceLabel / targetLabel
- Consumer-supplied listboxes carry their own ARIA roles

## Keyboard

- None at the container level — keyboard behavior lives on consumer-supplied listboxes and action buttons

## Focus after a move (P75-T6)

- Mark each move button `data-transfer-to="target"` or `data-transfer-to="source"`, the list its items go to
- While the button still has work after a move, focus stays on it, so a keyboard user can move the next item
- When the move leaves it `disabled`, `aria-disabled="true"` or removed, focus would fall to the page, so it follows the items:
  to that list's `role="listbox"`, else its first focusable element
- Focus is moved only if it was lost (on the page body or still on that button); a consumer that moved focus itself is left alone
- Implemented in all ten catalogs: Svelte, React, Solid, Vue, Angular, Web Components, Blazor (`TransferList.razor.js`), HTML (the snippet's script), Nunjucks (`attachTransferList` in `widget-init.js`) and Alpine (`lilyTransferList`) (tasks.md P75-T6)

## Props

- `label`: string (REQUIRED)
- `sourceLabel`: string (REQUIRED)
- `targetLabel`: string (REQUIRED)
- `source`: slot (REQUIRED)
- `target`: slot (REQUIRED)
- `actions`: slot (optional)
- `...restProps`: any additional HTML attributes

## Native platform

- Decision: hand-rolled because each side holds rich, consumer-rendered options and <select multiple> needs Ctrl/Shift-click that many users do not know
- Uses: native <button>s; two consumer listboxes
- Could use: <select multiple> per side
- Notes: Not an overlay.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> with class="transfer-list" and role="group"
- [ ] aria-label equals the label prop
- [ ] Source slot renders inside <section class="transfer-list-source"> with aria-label
- [ ] Target slot renders inside <section class="transfer-list-target"> with aria-label
- [ ] Actions slot renders inside <div class="transfer-list-actions"> only when provided
- [ ] Focus stays on a `data-transfer-to` button that still has work, and follows the items when the move disables it
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .transfer-list in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/transfer-list.html
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- Ant Design Transfer: https://ant.design/components/transfer
