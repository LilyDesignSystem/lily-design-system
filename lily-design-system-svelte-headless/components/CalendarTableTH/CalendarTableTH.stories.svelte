<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTableTH from "./CalendarTableTH.svelte";
    import CalendarTable from "../CalendarTable/CalendarTable.svelte";
    const { Story } = defineMeta({ title: "Headless/CalendarTableTH", component: CalendarTableTH });
</script>

<script lang="ts">
    import type { SortDirection } from "../table-sort";

    let sort = $state<SortDirection>("none");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Time");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Weekdays");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <CalendarTable label="Office hours">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <CalendarTableTH rowspan={0}>Time</CalendarTableTH>
                <CalendarTableTH
                    scope="colgroup"
                    colspan={2}>Weekdays</CalendarTableTH
                >
            </tr>
            <tr>
                <CalendarTableTH>Monday</CalendarTableTH>
                <CalendarTableTH>Tuesday</CalendarTableTH>
            </tr>
        </thead>
    </CalendarTable>
</Story>

<Story
    name="Sortable"
    asChild
    play={async ({ canvas, userEvent }) => {
        const header = canvas.getByRole("columnheader", { name: "Name" });
        await expect(header).toHaveAttribute("aria-sort", "none");
        await userEvent.click(canvas.getByRole("button", { name: "Name" }));
        await expect(header).toHaveAttribute("aria-sort", "ascending");
    }}
>
    <CalendarTable label="Products">
        <thead>
            <tr>
                <CalendarTableTH
                    {sort}
                    onsort={(next) => (sort = next)}>Name</CalendarTableTH
                >
            </tr>
        </thead>
    </CalendarTable>
</Story>
