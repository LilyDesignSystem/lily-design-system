<script
    lang="ts"
    module
>
    /** One choice: an opaque id the caller stores, and the text shown beside the checkbox. */
    export type ChecklistItem = { id: string; label: string; description?: string };
    /** The numbers behind every message, for the caller's own words and plural rules. */
    export type ChecklistCounts = {
        /** Choices in the collection. */
        total: number;
        /** Choices the search shows (the total when there is no search text). */
        matches: number;
        /** Choices ticked, shown or not. */
        selected: number;
        /** Choices ticked that the search hides. */
        selectedHidden: number;
    };
</script>

<script lang="ts">
    // SearchableChecklist: a composition, not a catalog component (tasks.md P96-T17, from the Roadmaps tracker's
    // "Finding and assigning records"). Fieldset + SearchInput + CheckList + CheckboxInput.
    //
    // - The ticked ids (selected) are stored apart from the visible results, so a choice the search hides survives
    //   a change to the visible ones and a cleared search.
    // - An empty collection (emptyText) is not "no matches" (noMatchesText).
    // - Every count is handed to the caller's status function, so the words and plural rules are the caller's.
    // - Clearing (the clear button, or Escape in the field) leaves focus in the search field.
    // - A short list (fewer items than searchFrom) has no search at all.
    // - With a name, the hidden ticked ids still go with the form, as hidden inputs.
    import Fieldset from "#lib/components/Fieldset/Fieldset.svelte";
    import SearchInput from "#lib/components/SearchInput/SearchInput.svelte";
    import CheckList from "#lib/components/CheckList/CheckList.svelte";
    import CheckboxInput from "#lib/components/CheckboxInput/CheckboxInput.svelte";
    import Button from "#lib/components/Button/Button.svelte";

    let {
        items,
        selected = $bindable([]),
        query = $bindable(""),
        legend,
        searchLabel,
        clearLabel,
        emptyText,
        noMatchesText,
        status = undefined,
        searchFrom = 8,
        name = undefined,
        matches = (item: ChecklistItem, text: string) =>
            `${item.label} ${item.description ?? ""}`.toLocaleLowerCase().includes(text),
    }: {
        items: ChecklistItem[];
        /** The ticked ids, in the order they were ticked. Bindable. */
        selected?: string[];
        /** The search text. Bindable. */
        query?: string;
        /** Names the whole group (the fieldset's legend). */
        legend: string;
        /** The search field's visible label. */
        searchLabel: string;
        /** The clear button's text. */
        clearLabel: string;
        /** Shown when the collection has no items at all. */
        emptyText: string;
        /** Shown when the collection has items but none matches the search. */
        noMatchesText: string;
        /** The caller's words for the counts, in a polite status line; nothing is said without it. */
        status?: (counts: ChecklistCounts) => string;
        /** The search shows from this many items; a shorter list is shown whole. */
        searchFrom?: number;
        /** A form field name: every ticked id is submitted, shown or hidden. */
        name?: string;
        /** Whether an item matches the trimmed, lower-cased search text; the default looks in its label and description. */
        matches?: (item: ChecklistItem, text: string) => boolean;
    } = $props();

    const uid = $props.id();
    const searchId = `searchable-checklist-search-${uid}`;
    const listId = `searchable-checklist-list-${uid}`;

    const searchable = $derived(items.length > 0 && items.length >= searchFrom);
    const text = $derived(searchable ? query.trim().toLocaleLowerCase() : "");
    const shown = $derived(text ? items.filter((item) => matches(item, text)) : items);
    const shownIds = $derived(new Set(shown.map((item) => item.id)));
    const hiddenSelected = $derived(selected.filter((id) => !shownIds.has(id)));
    const counts: ChecklistCounts = $derived({
        total: items.length,
        matches: shown.length,
        selected: selected.length,
        selectedHidden: hiddenSelected.length,
    });

    function toggle(id: string, on: boolean) {
        selected = on
            ? [...selected.filter((s) => s !== id), id]
            : selected.filter((s) => s !== id);
    }

    function clear() {
        query = "";
        // The button goes once the field is empty, so focus would fall to the page: keep it in the field.
        document.getElementById(searchId)?.focus();
    }
</script>

<Fieldset
    {legend}
    class="searchable-checklist"
    data-total={counts.total}
    data-matches={counts.matches}
    data-selected={counts.selected}
>
    {#if searchable}
        <div class="searchable-checklist-search">
            <label for={searchId}>{searchLabel}</label>
            <SearchInput
                id={searchId}
                bind:value={query}
                aria-controls={listId}
                autocomplete="off"
                data-lily-own-clear
            />
            {#if query}
                <Button
                    type="button"
                    class="searchable-checklist-clear"
                    onclick={clear}>{clearLabel}</Button
                >
            {/if}
        </div>
    {/if}
    {#if items.length === 0}
        <p
            class="searchable-checklist-empty"
            data-state="empty"
        >
            {emptyText}
        </p>
    {:else}
        <CheckList id={listId}>
            {#each shown as item (item.id)}
                <li class="check-list-item">
                    <label>
                        <CheckboxInput
                            {name}
                            value={item.id}
                            checked={selected.includes(item.id)}
                            onchange={(event) => toggle(item.id, event.currentTarget.checked)}
                        />
                        {item.label}
                    </label>
                    {#if item.description}
                        <span class="check-list-item-description">{item.description}</span>
                    {/if}
                </li>
            {/each}
        </CheckList>
        {#if shown.length === 0}
            <p
                class="searchable-checklist-no-matches"
                data-state="no-matches"
            >
                {noMatchesText}
            </p>
        {/if}
    {/if}
    {#if name}
        {#each hiddenSelected as id (id)}
            <input
                type="hidden"
                {name}
                value={id}
            />
        {/each}
    {/if}
    {#if status}
        <p
            class="searchable-checklist-status"
            role="status"
        >
            {status(counts)}
        </p>
    {/if}
</Fieldset>
