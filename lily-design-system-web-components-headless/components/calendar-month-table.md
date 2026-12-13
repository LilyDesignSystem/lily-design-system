# CalendarMonthTable

A native `<table role="grid" data-view="month">` for the month view of a calendar: week rows x 7 day columns. A structural wrapper like CalendarTable; the consumer supplies the head/body/rows/cells as light-DOM children (there are no CalendarMonthTable* sub-elements) and owns locale formatting (Intl) and cell content.

- Element: `<lily-calendar-month-table>`

## Usage

From the Storybook story, `components/calendar-month-table.stories.ts`.

```html
<lily-calendar-month-table label="January 2025">Col1</lily-calendar-month-table>
```

## Attributes

- `label` — REQUIRED. Accessible name for the period shown, via aria-label.
- `caption` — optional. Visible `<caption>` text.

**Deviation from nothing:** same limitation as calendar-table. Per the HTML5 parsing spec, literal thead/tbody/tr/th/td tags inside this custom element are dropped by the parser; populate rows/cells by DOM construction (createElement/appendChild). See calendar-table.ts for the full explanation.

## References

- `components/calendar-month-table/index.md` (canonical contract)
