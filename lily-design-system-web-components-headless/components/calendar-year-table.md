# CalendarYearTable

A native `<table role="grid" data-view="year">` for the year view of a calendar: 12 month cells (typically 3 x 4 or 4 x 3). A structural wrapper like CalendarTable; the consumer supplies the head/body/rows/cells as light-DOM children (there are no CalendarYearTable* sub-elements) and owns locale formatting (Intl) and cell content.

- Element: `<lily-calendar-year-table>`

## Usage

From the Storybook story, `components/calendar-year-table.stories.ts`.

```html
<lily-calendar-year-table label="2025">Col1</lily-calendar-year-table>
```

## Attributes

- `label` — REQUIRED. Accessible name for the period shown, via aria-label.
- `caption` — optional. Visible `<caption>` text.

**Deviation from nothing:** same limitation as calendar-table. Per the HTML5 parsing spec, literal thead/tbody/tr/th/td tags inside this custom element are dropped by the parser; populate rows/cells by DOM construction (createElement/appendChild). See calendar-table.ts for the full explanation.

## References

- `components/calendar-year-table/index.md` (canonical contract)
