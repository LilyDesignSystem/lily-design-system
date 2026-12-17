"use client";

// Expandable rows and long text (tasks.md P96-T15, ported from the SvelteKit reference in P96-T42).
//
// - ExpandableList (CollectionList + a disclosure per row): a native list with one disclosure button per row and the
//   row's own Move and Edit buttons beside it, never inside it. A press on the summary opens the row; Move and Edit
//   keep their own targets, so they never open or close it. This page's CSS stretches the disclosure button over the
//   row's summary line for pointer users, with the actions above it.
// - ClippedText: "Show more" only when the caller's line clamp clips the text, measured again after a resize, a
//   language change and a font load; the focused "Show less" stays until focus leaves it.
// The Welsh text is an unreviewed draft. e2e/expandable-rows.spec.ts checks it.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import Select from "@lily/Select";
import ExpandableList from "@/lib/compositions/ExpandableList";
import ClippedText from "@/lib/compositions/ClippedText";
import "./expandable-rows.css";

type Item = { id: string; title: string; summary: string; detail: string };
const ITEMS: Item[] = [
    {
        id: "item-1",
        title: "Electronic prescriptions in community pharmacies",
        summary: "Now",
        detail: "Pharmacies receive prescriptions from GP practices electronically, without paper.",
    },
    {
        id: "item-2",
        title: "Shared care record for urgent care",
        summary: "Next",
        detail: "Clinicians in urgent care see the medicines and allergies a GP practice has recorded.",
    },
    {
        id: "item-3",
        title: "Appointment reminders by text message",
        summary: "Later",
        detail: "People get a reminder two days before a hospital appointment, with a way to rearrange it.",
    },
];

// Long text: English and Welsh, so the language change re-measures the clamp.
const words = {
    en: {
        label: "Language",
        short: "Pharmacies receive prescriptions electronically.",
        long: "Pharmacies receive prescriptions from GP practices electronically, without paper. A person can choose a pharmacy near home or work, and change it at any time.",
        more: "Show more of the summary",
        less: "Show less of the summary",
    },
    cy: {
        label: "Iaith",
        short: "Mae fferyllfeydd yn derbyn presgripsiynau gan feddygfeydd teulu yn electronig, heb bapur. Gall person ddewis fferyllfa ger ei gartref neu ei waith, ei newid ar unrhyw adeg, a chasglu ei feddyginiaethau heb fynd â ffurflen bapur yno yn gyntaf. Mae'r fferyllfa yn gweld y presgripsiwn cyn gynted ag y caiff ei lofnodi, ac yn gallu paratoi'r feddyginiaeth cyn i'r person gyrraedd.",
        long: "Mae fferyllfeydd yn derbyn presgripsiynau gan feddygfeydd teulu yn electronig, heb bapur. Gall person ddewis fferyllfa ger ei gartref neu ei waith, ei newid ar unrhyw adeg, a chasglu ei feddyginiaethau heb fynd â ffurflen bapur yno yn gyntaf. Mae'r fferyllfa yn gweld y presgripsiwn cyn gynted ag y caiff ei lofnodi.",
        more: "Dangos mwy o'r crynodeb",
        less: "Dangos llai o'r crynodeb",
    },
};

export default function ExpandableRows() {
    const [items, setItems] = useState(ITEMS);
    const [open, setOpen] = useState<string[]>([]);
    const [said, setSaid] = useState("");
    const [language, setLanguage] = useState<"en" | "cy">("en");
    const t = words[language];

    function move(id: string, by: number) {
        const from = items.findIndex((item) => item.id === id);
        const to = from + by;
        if (from < 0 || to < 0 || to >= items.length) return;
        const next = [...items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        setItems(next);
        setSaid(`Moved ${item.title} to position ${to + 1} of ${next.length}.`);
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Expandable rows and long text</h1>

            <h2>Roadmap items</h2>
            <p>
                Open a row by its title to see its details. Move and Edit are separate buttons:
                pressing one never opens or closes the row.
            </p>
            <ExpandableList
                label="Roadmap items"
                rows={items}
                expanded={open}
                onExpandedChange={setOpen}
                rowLabel={(item) => item.title}
                summary={(item) => (
                    <>
                        <span className="expandable-rows-title">{item.title}</span>
                        <span className="expandable-rows-flag">{item.summary}</span>
                    </>
                )}
                details={(item) => <p>{item.detail}</p>}
                actions={(item) => (
                    <>
                        <Button
                            type="button"
                            onClick={() => move(item.id, -1)}
                        >
                            Move up <span className="screen-reader-span">{item.title}</span>
                        </Button>
                        <Button
                            type="button"
                            onClick={() => move(item.id, 1)}
                        >
                            Move down <span className="screen-reader-span">{item.title}</span>
                        </Button>
                        <Button
                            type="button"
                            onClick={() => setSaid(`Editing ${item.title}.`)}
                        >
                            Edit <span className="screen-reader-span">{item.title}</span>
                        </Button>
                    </>
                )}
            />
            <p
                className="expandable-rows-status"
                role="status"
            >
                {said}
            </p>

            <h2>Long text</h2>
            <p>
                The summary is clamped to three lines by this page&apos;s CSS. &quot;Show more&quot;
                appears only when the clamp cuts the text off, and is measured again when the width,
                the language or a font changes.
            </p>
            <label htmlFor="expandable-rows-language">{t.label}</label>
            <Select
                id="expandable-rows-language"
                label={t.label}
                value={language}
                onChange={(value) => setLanguage(value as "en" | "cy")}
            >
                <option value="en">English</option>
                <option value="cy">Cymraeg</option>
            </Select>

            <h3>Short summary</h3>
            <div data-testid="short-summary">
                <ClippedText
                    lang={language}
                    moreLabel={t.more}
                    lessLabel={t.less}
                >
                    {t.short}
                </ClippedText>
            </div>

            <h3>Long summary</h3>
            <div data-testid="long-summary">
                <ClippedText
                    lang={language}
                    moreLabel={t.more}
                    lessLabel={t.less}
                >
                    {t.long}
                </ClippedText>
            </div>
        </main>
    );
}
