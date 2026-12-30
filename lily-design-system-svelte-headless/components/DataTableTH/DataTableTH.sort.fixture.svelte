<script lang="ts">
    import DataTable from "../DataTable/DataTable.svelte";
    import DataTableTH from "./DataTableTH.svelte";
    import type { SortDirection } from "../table-sort";

    let sort = $state<SortDirection>("none");
</script>

<DataTable label="Products">
    <thead>
        <tr>
            <DataTableTH
                {sort}
                onsort={(next) => (sort = next)}>Name</DataTableTH
            >
        </tr>
    </thead>
    <tbody><tr><td>Apple</td></tr></tbody>
</DataTable>
