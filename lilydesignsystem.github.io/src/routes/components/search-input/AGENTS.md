# SearchInput

## Metadata

- Component: search-input
- PascalCase: SearchInput
- Description: an input for entering a search query <input type="search">
- Purpose: Collects a search query, so a phone offers a search keyboard and a screen reader announces a search field. Pair it with a form that has the search role.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <input>
- CSS class: .search-input
- Interactive: yes

## Key Behaviors

- Renders a single `<input type="search">` element for semantic search behavior
- Supports two-way binding for the `value` prop enabling two-way data binding with two-way `value` binding
- The `aria-label` prop provides an accessible name since there is no visible `<label>` element
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `name`, `placeholder`, `class`)
- The search type may trigger browser-native clear buttons and search-specific behaviors

## ARIA

- `aria-label={label}` -- provides the accessible name for the search field since no visible label element is associated

## Keyboard

- Escape: clears text that is there and stops there, so a dialog or popup around the field stays open; on an empty field it passes through. Svelte, React, Vue, Solid, Angular and Web Components do this themselves; so do the HTML snippet (its script), Nunjucks (`widget-init.js`), Alpine.js (`x-lily-search-input`) and Blazor (`SearchInput.razor.js`). Markup without the script leaves it to the browser, and WebKit neither clears the field nor keeps a modal dialog open (measured 2026-12-27)
- Enter: submits the containing form (standard input behavior)

## Props

- `label`: string (optional when a visible `<label for>`, a wrapping `<label>` or `aria-labelledby` names it; tasks.md P85-T24) -- accessible name applied via `aria-label`
- `value`: string (default: "") -- current search text, bindable with two-way `value` binding
- `required`: boolean (default: false) -- whether the field must be filled before form submission
- `disabled`: boolean (default: false) -- whether the input is disabled
- `...restProps`: spread onto the `<input>` element

## Acceptance Criteria

- [ ] Renders <input> element with class="search-input"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .search-input in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/search-input.html
- WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/
- MDN input type="search": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/search
