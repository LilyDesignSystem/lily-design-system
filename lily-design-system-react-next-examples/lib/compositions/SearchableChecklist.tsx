"use client";

// SearchableChecklist: a composition, not a catalog component (tasks.md P96-T17, ported from the SvelteKit examples in
// P96-T42). Fieldset + SearchInput + CheckList + CheckboxInput.
//
// - The ticked ids (selected) are stored apart from the visible results, so a choice the search hides survives
//   a change to the visible ones and a cleared search.
// - An empty collection (emptyText) is not "no matches" (noMatchesText).
// - Every count is handed to the caller's status function, so the words and plural rules are the caller's.
// - Clearing (the clear button, or Escape in the field) leaves focus in the search field. Escape is handled here, as
//   the Svelte SearchInput does, because Firefox does not clear a search field on Escape natively.
// - A short list (fewer items than searchFrom) has no search at all.
// - With a name, the hidden ticked ids still go with the form, as hidden inputs.

import { useId, useState, type KeyboardEvent } from "react";
import Fieldset from "@lily/Fieldset";
import SearchInput from "@lily/SearchInput";
import CheckList from "@lily/CheckList";
import CheckboxInput from "@lily/CheckboxInput";
import Button from "@lily/Button";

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

const defaultMatches = (item: ChecklistItem, text: string) =>
    `${item.label} ${item.description ?? ""}`.toLocaleLowerCase().includes(text);

export default function SearchableChecklist({
    items,
    selected: selectedProp,
    onSelectedChange,
    query: queryProp,
    onQueryChange,
    legend,
    searchLabel,
    clearLabel,
    emptyText,
    noMatchesText,
    status,
    searchFrom = 8,
    name,
    matches = defaultMatches,
}: {
    items: ChecklistItem[];
    /** The ticked ids, in the order they were ticked. Controlled when given with onSelectedChange. */
    selected?: string[];
    onSelectedChange?: (selected: string[]) => void;
    /** The search text. Controlled when given with onQueryChange. */
    query?: string;
    onQueryChange?: (query: string) => void;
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
}) {
    const uid = useId();
    const searchId = `searchable-checklist-search-${uid}`;
    const listId = `searchable-checklist-list-${uid}`;

    const [ownSelected, setOwnSelected] = useState<string[]>([]);
    const [ownQuery, setOwnQuery] = useState("");
    const selected = selectedProp ?? ownSelected;
    const query = queryProp ?? ownQuery;
    const setSelected = (next: string[]) =>
        onSelectedChange ? onSelectedChange(next) : setOwnSelected(next);
    const setQuery = (next: string) => (onQueryChange ? onQueryChange(next) : setOwnQuery(next));

    const searchable = items.length > 0 && items.length >= searchFrom;
    const text = searchable ? query.trim().toLocaleLowerCase() : "";
    const shown = text ? items.filter((item) => matches(item, text)) : items;
    const shownIds = new Set(shown.map((item) => item.id));
    const hiddenSelected = selected.filter((id) => !shownIds.has(id));
    const counts: ChecklistCounts = {
        total: items.length,
        matches: shown.length,
        selected: selected.length,
        selectedHidden: hiddenSelected.length,
    };

    function toggle(id: string, on: boolean) {
        setSelected(
            on ? [...selected.filter((s) => s !== id), id] : selected.filter((s) => s !== id),
        );
    }

    function clear() {
        setQuery("");
        // The button goes once the field is empty, so focus would fall to the page: keep it in the field.
        document.getElementById(searchId)?.focus();
    }

    function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing)
            return;
        if (event.currentTarget.value === "") return;
        event.preventDefault();
        event.stopPropagation();
        setQuery("");
    }

    return (
        <Fieldset
            legend={legend}
            className="searchable-checklist"
            data-total={counts.total}
            data-matches={counts.matches}
            data-selected={counts.selected}
        >
            {searchable && (
                <div className="searchable-checklist-search">
                    <label htmlFor={searchId}>{searchLabel}</label>
                    <SearchInput
                        id={searchId}
                        label={searchLabel}
                        value={query}
                        onChange={setQuery}
                        onKeyDown={onSearchKeyDown}
                        aria-controls={listId}
                        autoComplete="off"
                        data-lily-own-clear=""
                    />
                    {query && (
                        <Button
                            type="button"
                            className="searchable-checklist-clear"
                            onClick={clear}
                        >
                            {clearLabel}
                        </Button>
                    )}
                </div>
            )}
            {items.length === 0 ? (
                <p
                    className="searchable-checklist-empty"
                    data-state="empty"
                >
                    {emptyText}
                </p>
            ) : (
                <>
                    <CheckList id={listId}>
                        {shown.map((item) => (
                            <li
                                key={item.id}
                                className="check-list-item"
                            >
                                <label>
                                    <CheckboxInput
                                        name={name}
                                        value={item.id}
                                        checked={selected.includes(item.id)}
                                        onChange={(on: boolean) => toggle(item.id, on)}
                                    />{" "}
                                    {item.label}
                                </label>
                                {item.description && (
                                    <span className="check-list-item-description">
                                        {item.description}
                                    </span>
                                )}
                            </li>
                        ))}
                    </CheckList>
                    {shown.length === 0 && (
                        <p
                            className="searchable-checklist-no-matches"
                            data-state="no-matches"
                        >
                            {noMatchesText}
                        </p>
                    )}
                </>
            )}
            {name &&
                hiddenSelected.map((id) => (
                    <input
                        key={id}
                        type="hidden"
                        name={name}
                        value={id}
                    />
                ))}
            {status && (
                <p
                    className="searchable-checklist-status"
                    role="status"
                >
                    {status(counts)}
                </p>
            )}
        </Fieldset>
    );
}
