# CalendarWeekTable

A native `<table role="grid" data-view="week">` for the week view of a calendar: 7 day columns. A structural wrapper like CalendarTable; the consumer supplies the head/body/rows/cells as light-DOM children (there are no CalendarWeekTable* sub-elements) and owns locale formatting (Intl) and cell content.

- Element: `<lily-calendar-week-table>`

## Usage

From the Storybook story, `components/calendar-week-table.stories.ts`.

```html
<lily-calendar-week-table label="Week of 6 January 2025">Col1</lily-calendar-week-table>
```

## Attributes

- `label` — REQUIRED. Accessible name for the period shown, via aria-label.
- `caption` — optional. Visible `<caption>` text.

**Deviation from nothing:** same limitation as calendar-table. Per the HTML5 parsing spec, literal thead/tbody/tr/th/td tags inside this custom element are dropped by the parser; populate rows/cells by DOM construction (createElement/appendChild). See calendar-table.ts for the full explanation.

## References

- `components/calendar-week-table/index.md` (canonical contract)
