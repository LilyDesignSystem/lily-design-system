"use client";

// Tree navigation (tasks.md P70-T2): a handbook's sections as a WAI-ARIA tree inside a navigation landmark. One Tab stop,
// the current page; arrows move, open and close; Enter or Space follows the item's link; type a letter to jump.
// e2e/tree-nav.spec.ts checks it in a real browser.
import { useState } from "react";
import TreeLink from "@lily/TreeLink";
import TreeList from "@lily/TreeList";
import TreeListItem from "@lily/TreeListItem";
import TreeNav from "@lily/TreeNav";

type Page = { id: string; label: string; children?: Page[] };

// To add a page, add one entry; a page with children is a branch.
const pages: Page[] = [
    {
        id: "getting-started",
        label: "Getting started",
        children: [
            { id: "registering", label: "Registering" },
            { id: "first-appointment", label: "Your first appointment" },
        ],
    },
    {
        id: "clinics",
        label: "Clinics",
        children: [
            {
                id: "physiotherapy",
                label: "Physiotherapy",
                children: [
                    { id: "referrals", label: "Referrals" },
                    { id: "exercises", label: "Exercises at home" },
                ],
            },
            { id: "dietetics", label: "Dietetics" },
        ],
    },
    { id: "accessibility", label: "Accessibility" },
    { id: "contact-us", label: "Contact us" },
];

function find(list: Page[], id: string, trail: Page[] = []): Page[] | undefined {
    for (const p of list) {
        if (p.id === id) return [...trail, p];
        const found = p.children && find(p.children, id, [...trail, p]);
        if (found) return found;
    }
}

const css = `
/* The breakpoint is the application's. Narrow first: the tree above the page. */
.tree-nav-demo { display: grid; gap: 1.5rem; }
@media (min-width: 48rem) {
    .tree-nav-demo { grid-template-columns: minmax(12rem, 18rem) minmax(0, 1fr); align-items: start; }
}
.tree-nav-demo [role="treeitem"] { display: block; padding-block: 0.25rem; }
/* Leaves line up with branch labels, past the toggle's width. */
.tree-nav-demo [role="treeitem"]:not([aria-expanded]) > .tree-link { margin-inline-start: 1.5rem; }
.tree-nav-demo .tree-link { display: inline-block; min-block-size: 1.5rem; }
.tree-nav-demo .tree-link[aria-current="page"] { font-weight: bold; }
.tree-nav-demo-toggle {
    display: inline-flex; inline-size: 1.5rem; block-size: 1.5rem;
    align-items: center; justify-content: center; cursor: pointer;
}
.tree-nav-demo-toggle svg { transition: rotate 0.15s; }
.tree-nav-demo [aria-expanded="true"] > .tree-nav-demo-toggle svg { rotate: 90deg; }
.tree-nav-demo :dir(rtl) .tree-nav-demo-toggle svg { scale: -1 1; }
@media (prefers-reduced-motion: reduce) { .tree-nav-demo-toggle svg { transition: none; } }
`;

// Each item is named by its own link (aria-labelledby), not by the pages nested inside it.
// Enter or Space on an item clicks it (TreeList); a click on the item itself follows its own link.
function follow(event: React.MouseEvent<HTMLElement>) {
    const item = event.currentTarget;
    if (event.target === item) item.querySelector<HTMLElement>(":scope > .tree-link")?.click();
}

export default function TreeNavPage() {
    const [current, setCurrent] = useState("first-appointment");
    // The branches on the way to the current page start open; the rest start closed.
    const [open, setOpen] = useState<Record<string, boolean>>(() =>
        Object.fromEntries((find(pages, "first-appointment") ?? []).map((p) => [p.id, true])),
    );
    const trail = find(pages, current) ?? [];
    const set = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));

    const branch = (list: Page[]) =>
        list.map((p) => (
            <TreeListItem
                key={p.id}
                aria-labelledby={`tree-nav-demo-${p.id}`}
                expanded={p.children ? (open[p.id] ?? false) : undefined}
                onExpandedChange={(v: boolean) => set(p.id, v)}
                tabIndex={p.id === current ? 0 : -1}
                onClick={follow}
            >
                {p.children && (
                    // A pointer affordance only: the keyboard opens a branch with the arrows, and aria-expanded says it.
                    <span
                        className="tree-nav-demo-toggle"
                        onClick={(e) => {
                            e.stopPropagation();
                            set(p.id, !open[p.id]);
                        }}
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 16 16"
                            width="1rem"
                            height="1rem"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M6 3l5 5-5 5" />
                        </svg>
                    </span>
                )}
                {/* The item is the Tab stop, so its link is reached through the item, not by Tab. */}
                <TreeLink
                    id={`tree-nav-demo-${p.id}`}
                    href={`#${p.id}`}
                    tabIndex={-1}
                    aria-current={p.id === current ? "page" : undefined}
                    onClick={() => setCurrent(p.id)}
                >
                    {p.label}
                </TreeLink>
                {p.children && (
                    <ol
                        className="tree-list"
                        role="group"
                        hidden={!open[p.id]}
                    >
                        {branch(p.children)}
                    </ol>
                )}
            </TreeListItem>
        ));

    return (
        <main className="page-wrapper">
            <style>{css}</style>
            <h1>Tree navigation</h1>
            <p>
                A handbook&apos;s pages as a tree. Tab reaches the current page; the up and down
                arrows move between the pages shown, right opens a section and left closes it, and
                Enter follows the link.
            </p>
            <div className="tree-nav-demo">
                <TreeNav label="Handbook">
                    <TreeList label="Handbook pages">{branch(pages)}</TreeList>
                </TreeNav>
                <section
                    className="tree-nav-demo-content"
                    aria-labelledby="tree-nav-demo-heading"
                >
                    <h2 id="tree-nav-demo-heading">{trail.at(-1)?.label}</h2>
                    <p>In: {trail.map((p) => p.label).join(" › ")}</p>
                    <p>The page would be here.</p>
                </section>
            </div>
        </main>
    );
}
