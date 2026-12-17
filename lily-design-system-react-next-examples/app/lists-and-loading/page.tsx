"use client";

// Lists and loading (tasks.md P96-T25, ported from the SvelteKit reference in P96-T42; Roadmaps' loading grid is the
// case). Three parts:
// - LoadingList: Skeleton placeholders in the caller's columns and count, EmptyState with the caller's action, the
//   loaded cards, and one status message for the whole list.
// - A single-link card (Card with wholeCardLink) beside an item whose actions keep their own targets.
// - RecordTable: a table row and its narrow card.
// e2e/lists-and-loading.spec.ts checks it.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import Card from "@lily/Card";
import CollectionList from "@lily/CollectionList";
import CollectionListItem from "@lily/CollectionListItem";
import RadioGroup from "@lily/RadioGroup";
import ScreenReaderSpan from "@lily/ScreenReaderSpan";
import LoadingList from "@/lib/compositions/LoadingList";
import RecordTable, { type RecordColumn, type RecordRow } from "@/lib/compositions/RecordTable";

type Roadmap = { id: string; title: string; summary: string; updated: string };
const roadmaps: Roadmap[] = [
    {
        id: "rm-101",
        title: "Cancer services",
        summary: "Faster diagnosis and treatment pathways.",
        updated: "Updated 3 December 2026",
    },
    {
        id: "rm-102",
        title: "Cardiac care",
        summary: "Heart failure clinics closer to home.",
        updated: "Updated 28 November 2026",
    },
    {
        id: "rm-107",
        title: "Eye care",
        summary: "Referrals from optometrists in one step.",
        updated: "Updated 12 November 2026",
    },
];

const plural = new Intl.PluralRules("en");
const readyText = (n: number) =>
    `${n} ${plural.select(n) === "one" ? "roadmap" : "roadmaps"} loaded.`;

const columns: RecordColumn[] = [
    { key: "title", label: "Roadmap" },
    { key: "lead", label: "Lead" },
    { key: "items", label: "Items" },
    { key: "updated", label: "Last updated" },
];
const rows: RecordRow[] = [
    {
        id: "rm-101",
        href: "#rm-101",
        cells: {
            title: "Cancer services",
            lead: "Alys Morgan",
            items: "14",
            updated: "3 December 2026",
        },
    },
    {
        id: "rm-102",
        href: "#rm-102",
        cells: {
            title: "Cardiac care",
            lead: "Dewi Price",
            items: "9",
            updated: "28 November 2026",
        },
    },
];

const choices = [
    { value: "loading", label: "Loading" },
    { value: "ready", label: "Loaded" },
    { value: "empty", label: "Empty" },
] as const;

export default function ListsAndLoading() {
    // The page, not the composition, decides the state; a real app would set it from its own fetch.
    const [shown, setShown] = useState<"loading" | "ready" | "empty">("loading");
    const [acted, setActed] = useState("");

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Lists and loading</h1>

            <h2>Roadmaps</h2>
            <RadioGroup label="Show the list as">
                <legend>Show the list as</legend>
                {choices.map((choice) => (
                    <label key={choice.value}>
                        <input
                            type="radio"
                            name="shown"
                            value={choice.value}
                            checked={shown === choice.value}
                            onChange={() => setShown(choice.value)}
                        />{" "}
                        {choice.label}
                    </label>
                ))}
            </RadioGroup>
            <LoadingList
                loading={shown === "loading"}
                items={shown === "empty" ? [] : roadmaps}
                label="Roadmaps"
                loadingText="Loading roadmaps."
                readyText={readyText}
                emptyText="There are no roadmaps yet."
                placeholders={6}
                columns={3}
                item={(roadmap) => (
                    <Card
                        heading={roadmap.title}
                        href={`#${roadmap.id}`}
                        wholeCardLink
                    >
                        <p>{roadmap.summary}</p>
                        <p>{roadmap.updated}</p>
                    </Card>
                )}
                empty={
                    <>
                        <h3>There are no roadmaps yet</h3>
                        <p>Roadmaps you create or are invited to appear here.</p>
                        <Button onClick={() => setActed("create")}>Create a roadmap</Button>
                    </>
                }
            />

            <h2>A single-link card beside an item with its own actions</h2>
            <p>
                The whole card is one link. The item&apos;s title is a link too, but its Edit and
                Move buttons keep their own targets, so the rest of the item is not a link.
            </p>
            <CollectionList label="Single-link card and item with actions">
                <li className="collection-list-item">
                    <Card
                        heading="Child health"
                        href="#rm-103"
                        wholeCardLink
                    >
                        <p>Health visiting and school nursing records in one place.</p>
                    </Card>
                </li>
                <CollectionListItem
                    heading="Dental services"
                    href="#rm-104"
                    description="Routine check-ups booked online."
                >
                    <Button
                        className="item-action"
                        onClick={() => setActed("edit rm-104")}
                    >
                        Edit<ScreenReaderSpan>{"\u00a0"}Dental services</ScreenReaderSpan>
                    </Button>
                    <Button
                        className="item-action"
                        onClick={() => setActed("move rm-104")}
                    >
                        Move<ScreenReaderSpan>{"\u00a0"}Dental services</ScreenReaderSpan>
                    </Button>
                </CollectionListItem>
            </CollectionList>
            <p
                className="lists-and-loading-acted"
                data-acted={acted}
            >
                {acted ? `Last action: ${acted}` : ""}
            </p>

            <h2>A table row and its narrow card</h2>
            <RecordTable
                label="Roadmap leads"
                columns={columns}
                rows={rows}
            />
        </main>
    );
}
