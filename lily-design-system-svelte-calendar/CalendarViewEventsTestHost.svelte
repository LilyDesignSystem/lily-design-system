<!--
  Test-only host: exercises the `day` snippet prop with real Svelte
  template syntax rather than hand-constructing Svelte's internal
  snippet-calling convention (fragile, undocumented, and unnecessary
  once a real .svelte host does the same job). Used only by
  CalendarView.test.ts §8.12.
-->
<script lang="ts">
    import CalendarView from "./CalendarView.svelte";
    import type {
        CalendarEvent,
        CalendarEventField,
        CalendarViewMessages,
    } from "./CalendarView.svelte";

    let {
        view = "week",
        anchorDate = "2026-01-06",
        events,
        messages: labels,
        onEventClick,
        selectedDate,
        minDate,
        ranges,
        maxEvents,
        onEventMove,
        eventFields,
    }: {
        view?: "day" | "week" | "four-week" | "month";
        anchorDate?: string;
        events: CalendarEvent[];
        messages?: CalendarViewMessages;
        onEventClick?: (e: CalendarEvent) => void;
        selectedDate?: string;
        minDate?: string;
        ranges?: { start: string; end: string; kind?: string }[];
        maxEvents?: number;
        onEventMove?: (e: CalendarEvent, d: string) => void;
        eventFields?: CalendarEventField[];
    } = $props();
</script>

<CalendarView
    label="Appointments"
    {view}
    {anchorDate}
    {events}
    messages={labels}
    {onEventClick}
    {selectedDate}
    {minDate}
    {ranges}
    {maxEvents}
    {onEventMove}
    {eventFields}
>
    {#snippet day(args)}
        <span data-testid={`events-${args.date}`}>{args.events.map((e) => e.id).join(",")}</span>
        <span data-testid={`cap-${args.date}`}>{args.visibleEvents.length}/{args.hiddenCount}</span>
        {#if args.selected}<i data-snippet-selected></i>{/if}
        {#if args.ranges.length}<i data-snippet-ranges={args.ranges.map((r) => r.kind).join(",")}
            ></i>{/if}
        {#if args.disabled}<i data-snippet-disabled></i>{/if}
        {#each args.events as ev (ev.id)}
            <button
                type="button"
                data-event-open
                {...args.eventProps(ev)}
                onclick={() => args.openEvent(ev)}>{ev.id}</button
            >
            <span data-testid={`field-${ev.id}-room`}>{args.fieldText(ev, "room")}</span>
        {/each}
    {/snippet}
</CalendarView>
