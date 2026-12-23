import { createRawSnippet } from "svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";
import Table from "../components/Table/Table.svelte";
import TableTH from "../components/TableTH/TableTH.svelte";
import TableTD from "../components/TableTD/TableTD.svelte";
import CalendarTableTH from "../components/CalendarTableTH/CalendarTableTH.svelte";
import DataTableTH from "../components/DataTableTH/DataTableTH.svelte";
import GanttTableTH from "../components/GanttTableTH/GanttTableTH.svelte";
import KanbanTableTH from "../components/KanbanTableTH/KanbanTableTH.svelte";
import CalendarTable from "../components/CalendarTable/CalendarTable.svelte";
import CalendarDayTable from "../components/CalendarDayTable/CalendarDayTable.svelte";
import CalendarWeekTable from "../components/CalendarWeekTable/CalendarWeekTable.svelte";
import CalendarMonthTable from "../components/CalendarMonthTable/CalendarMonthTable.svelte";
import CalendarYearTable from "../components/CalendarYearTable/CalendarYearTable.svelte";
import DataTable from "../components/DataTable/DataTable.svelte";
import GanttTable from "../components/GanttTable/GanttTable.svelte";
import KanbanTable from "../components/KanbanTable/KanbanTable.svelte";

const heading = createRawSnippet(() => ({ render: () => "<span>Region</span>" }));
for (const [name, Header] of Object.entries({
    CalendarTableTH,
    DataTableTH,
    GanttTableTH,
    KanbanTableTH,
})) {
    test(`${name} preserves a zero row span and a group scope before hydration`, () => {
        const { body } = render(Header, {
            props: { scope: "rowgroup", rowspan: 0, children: heading },
        });
        expect(body).toContain('scope="rowgroup"');
        expect(body).toContain('rowspan="0"');
        expect(body).not.toContain("colspan=");
    });
}
test("static table headers preserve their column group and zero row span", () => {
    const { body } = render(TableTH, {
        props: { scope: "colgroup", colSpan: 2, rowSpan: 0, children: heading },
    });
    expect(body).toContain('scope="colgroup"');
    expect(body).toContain('colspan="2"');
    expect(body).toContain('rowspan="0"');
});
test("zero spans the rest of a row group but is not a valid column count", () => {
    const { body } = render(TableTD, { props: { colSpan: 0, rowSpan: 0, children: heading } });
    expect(body).toContain('rowspan="0"');
    expect(body).not.toContain("colspan=");
});

const rows = createRawSnippet(() => ({ render: () => "<tbody><tr><td>2</td></tr></tbody>" }));
for (const [name, Grid] of Object.entries({
    CalendarTable,
    CalendarDayTable,
    CalendarWeekTable,
    CalendarMonthTable,
    CalendarYearTable,
    DataTable,
    GanttTable,
    KanbanTable,
})) {
    test(`${name} leaves the visible caption as the name when the label is blank`, () => {
        const { body } = render(Grid, {
            props: { label: "   ", caption: "Schedule", children: rows },
        });
        expect(body).not.toContain("aria-label=");
        expect(body).toContain("<caption>");
        expect(body).toContain("Schedule");
        expect(body.indexOf("<caption>")).toBeLessThan(body.indexOf("<tbody>"));
    });
}
test("a static table with a heading reference omits a blank label", () => {
    const { body } = render(Table, {
        props: { label: "  ", "aria-labelledby": "fees", children: rows },
    });
    expect(body).toContain('aria-labelledby="fees"');
    expect(body).not.toContain("aria-label=");
});
