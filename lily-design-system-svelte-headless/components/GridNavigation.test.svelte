<script lang="ts">
    import CalendarDayTable from "./CalendarDayTable/CalendarDayTable.svelte";
    import CalendarWeekTable from "./CalendarWeekTable/CalendarWeekTable.svelte";
    import CalendarMonthTable from "./CalendarMonthTable/CalendarMonthTable.svelte";
    import CalendarYearTable from "./CalendarYearTable/CalendarYearTable.svelte";
    import KanbanTable from "./KanbanTable/KanbanTable.svelte";
    import KanbanTableTD from "./KanbanTableTD/KanbanTableTD.svelte";
    import DataTable from "./DataTable/DataTable.svelte";
    import CalendarTable from "./CalendarTable/CalendarTable.svelte";
    import GanttTable from "./GanttTable/GanttTable.svelte";
    import DataTableTD from "./DataTableTD/DataTableTD.svelte";
    import CalendarTableTD from "./CalendarTableTD/CalendarTableTD.svelte";
    import GanttTableTD from "./GanttTableTD/GanttTableTD.svelte";

    let {
        kind,
        owner = false,
        hideSecond = false,
        reserve,
        onkeydown,
    }: {
        kind: "calendar" | "day" | "week" | "month" | "year" | "data" | "gantt" | "kanban";
        owner?: boolean;
        hideSecond?: boolean;
        reserve?: (event: KeyboardEvent) => void;
        onkeydown?: (event: KeyboardEvent) => void;
    } = $props();
    const Grid = $derived(
        {
            calendar: CalendarTable,
            day: CalendarDayTable,
            week: CalendarWeekTable,
            month: CalendarMonthTable,
            year: CalendarYearTable,
            data: DataTable,
            gantt: GanttTable,
            kanban: KanbanTable,
        }[kind],
    );
    const Cell = $derived(
        {
            calendar: CalendarTableTD,
            day: CalendarTableTD,
            week: CalendarTableTD,
            month: CalendarTableTD,
            year: CalendarTableTD,
            data: DataTableTD,
            gantt: GanttTableTD,
            kanban: KanbanTableTD,
        }[kind],
    );
</script>

<Grid
    label="Schedule"
    data-consumer-keys={owner ? "" : undefined}
    {onkeydown}
>
    <tbody
        ><tr>
            <Cell
                {...Cell === CalendarTableTD ? { selected: true } : { active: true }}
                onkeydown={reserve}>1</Cell
            >
            <Cell aria-hidden={hideSecond || undefined}>2</Cell>
            <Cell>3</Cell>
        </tr></tbody
    >
</Grid>
