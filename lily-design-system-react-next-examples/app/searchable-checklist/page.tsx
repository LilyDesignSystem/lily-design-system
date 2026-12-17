"use client";

// A searchable checklist: assign roadmaps to a team member (tasks.md P96-T17, ported from the SvelteKit reference in
// P96-T42). The SearchableChecklist composition (Fieldset + SearchInput + CheckList + CheckboxInput) keeps the ticked
// ids apart from what the search shows, so a choice the search hides survives. The words and the plural rules are this
// page's: the composition hands over the counts and Intl.PluralRules picks the form. A short list has no search, and an
// empty collection says so in its own words, not "no matches". e2e/searchable-checklist.spec.ts checks it.

import { useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import SearchableChecklist, {
    type ChecklistCounts,
    type ChecklistItem,
} from "@/lib/compositions/SearchableChecklist";

const roadmaps: ChecklistItem[] = [
    { id: "rm-101", label: "Cancer services" },
    { id: "rm-102", label: "Cardiac care" },
    { id: "rm-103", label: "Child health" },
    { id: "rm-104", label: "Dental services" },
    { id: "rm-105", label: "Diabetes care" },
    { id: "rm-106", label: "Digital front door" },
    { id: "rm-107", label: "Eye care" },
    { id: "rm-108", label: "Maternity" },
    { id: "rm-109", label: "Mental health" },
    { id: "rm-110", label: "Pharmacy" },
    { id: "rm-111", label: "Stroke care" },
    { id: "rm-112", label: "Urgent care" },
];
const regions: ChecklistItem[] = [
    { id: "region-north", label: "North" },
    { id: "region-south-east", label: "South east" },
    { id: "region-south-west", label: "South west" },
];

// English plural forms from Intl.PluralRules; another language brings its own forms and words.
const plural = new Intl.PluralRules("en");
const roadmapWord = (n: number) => (plural.select(n) === "one" ? "roadmap" : "roadmaps");
function roadmapStatus({ total, matches, selected, selectedHidden }: ChecklistCounts) {
    const shown =
        matches === total
            ? `${total} ${roadmapWord(total)}`
            : `${matches} of ${total} ${roadmapWord(total)} shown`;
    const ticked = `${selected} selected`;
    const hidden = selectedHidden ? `, ${selectedHidden} hidden by the search` : "";
    return `${shown}. ${ticked}${hidden}.`;
}

export default function SearchableChecklistPage() {
    const [assigned, setAssigned] = useState<string[]>(["rm-102"]);
    const [query, setQuery] = useState("");
    const [chosenRegions, setChosenRegions] = useState<string[]>([]);
    const [saved, setSaved] = useState("");

    function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSaved(data.getAll("roadmap").join(" "));
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A searchable checklist</h1>
            <p>
                Assign roadmaps to a team member. Search the list to find them; a roadmap you ticked
                stays ticked while a search hides it, and is still saved. Clearing the search keeps
                you in the search field.
            </p>

            <form onSubmit={onSubmit}>
                <SearchableChecklist
                    items={roadmaps}
                    selected={assigned}
                    onSelectedChange={setAssigned}
                    query={query}
                    onQueryChange={setQuery}
                    name="roadmap"
                    legend="Assigned roadmaps"
                    searchLabel="Search roadmaps"
                    clearLabel="Clear search"
                    emptyText="There are no roadmaps yet."
                    noMatchesText="No roadmaps match your search."
                    status={roadmapStatus}
                />
                <Button type="submit">Save roadmaps</Button>
            </form>
            {saved !== "" && (
                <p
                    className="searchable-checklist-saved"
                    data-saved={saved}
                >
                    Saved:{" "}
                    {saved
                        .split(" ")
                        .map((id) => roadmaps.find((r) => r.id === id)?.label)
                        .join(", ")}
                </p>
            )}

            <h2>A short list, with no search</h2>
            <SearchableChecklist
                items={regions}
                selected={chosenRegions}
                onSelectedChange={setChosenRegions}
                legend="Regions"
                searchLabel="Search regions"
                clearLabel="Clear search"
                emptyText="There are no regions yet."
                noMatchesText="No regions match your search."
            />

            <h2>An empty collection</h2>
            <SearchableChecklist
                items={[]}
                legend="Archived roadmaps"
                searchLabel="Search archived roadmaps"
                clearLabel="Clear search"
                emptyText="There are no archived roadmaps."
                noMatchesText="No archived roadmaps match your search."
            />
        </main>
    );
}
