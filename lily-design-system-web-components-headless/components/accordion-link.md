# AccordionLink

A simple semantic `<a>` element for accordion navigation. Designed to be used inside an AccordionListItem.

- Element: `<lily-accordion-link>`

## Usage

From the Storybook story, `components/accordion-link.stories.ts`.

```html
<lily-accordion-link href="#section-1">Section 1</lily-accordion-link>
```

## Attributes

- `href` — REQUIRED. The URL to navigate to.
- `label` — optional accessible label override, via aria-label.
- `...rest` — spread onto the `<a>`.

## References

- `components/accordion-link/index.md` (canonical contract)
- WAI-ARIA Accordion Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
