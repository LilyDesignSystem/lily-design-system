import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import {
    BackLink,
    TreeLink,
    TreeList,
    TreeListItem,
    TreeNav,
} from "@lilydesignsystem/solid-headless";

// Tree navigation (tasks.md P70-T1, P70-T2), ported from the SvelteKit reference: a handbook's sections as a WAI-ARIA
// tree inside a navigation landmark. One Tab stop, the current page; arrows move, open and close; Enter or Space
// follows the item's link; type a letter to jump. e2e/tree-nav.spec.ts checks it in a real browser.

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

// Each item is named by its own link (aria-labelledby), not by the pages nested inside it.
// Enter or Space on an item clicks it (TreeList); a click on the item itself follows its own link.
function follow(event: MouseEvent) {
    const item = event.currentTarget as HTMLElement;
    if (event.target === item) item.querySelector<HTMLElement>(":scope > .tree-link")?.click();
}

export default function TreeNavDemo(): JSX.Element {
    const [current, setCurrent] = createSignal("first-appointment");
    // The branches on the way to the current page start open; the rest start closed.
    const [open, setOpen] = createSignal<Record<string, boolean>>(
        Object.fromEntries((find(pages, "first-appointment") ?? []).map((p) => [p.id, true])),
    );
    const isOpen = (id: string) => open()[id] ?? false;
    const setBranch = (id: string, value: boolean) => setOpen((o) => ({ ...o, [id]: value }));
    const trail = () => find(pages, current()) ?? [];

    const branch = (list: Page[]): JSX.Element => (
        <For each={list}>
            {(p) => {
                return (
                    <TreeListItem
                        aria-labelledby={`tree-nav-demo-${p.id}`}
                        expanded={p.children ? isOpen(p.id) : undefined}
                        onExpandedChange={(value: boolean) => setBranch(p.id, value)}
                        tabindex={p.id === current() ? 0 : -1}
                        onClick={follow}
                    >
                        <Show when={p.children}>
                            {/* A pointer affordance only: the keyboard opens a branch with the arrows, and aria-expanded says it. */}
                            <span
                                class="tree-nav-demo-toggle"
                                aria-hidden="true"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setBranch(p.id, !isOpen(p.id));
                                }}
                            >
                                <svg
                                    viewBox="0 0 16 16"
                                    width="1rem"
                                    height="1rem"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.6"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path d="M6 3l5 5-5 5" />
                                </svg>
                            </span>
                        </Show>
                        {/* The item is the Tab stop, so its link is reached through the item, not by Tab. */}
                        <TreeLink
                            id={`tree-nav-demo-${p.id}`}
                            href={`#${p.id}`}
                            tabindex={-1}
                            // Solid Router marks every same-page link current (it ignores the hash); a value the page sets is left alone.
                            aria-current={p.id === current() ? "page" : "false"}
                            onClick={() => setCurrent(p.id)}
                        >
                            {p.label}
                        </TreeLink>
                        <Show when={p.children}>
                            <ol
                                class="tree-list"
                                role="group"
                                hidden={!isOpen(p.id)}
                            >
                                {branch(p.children!)}
                            </ol>
                        </Show>
                    </TreeListItem>
                );
            }}
        </For>
    );

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Tree navigation</h1>
            <p>
                A handbook's pages as a tree. Tab reaches the current page; the up and down arrows
                move between the pages shown, right opens a section and left closes it, and Enter
                follows the link.
            </p>

            <div class="tree-nav-demo">
                <TreeNav label="Handbook">
                    <TreeList label="Handbook pages">{branch(pages)}</TreeList>
                </TreeNav>

                <section
                    class="tree-nav-demo-content"
                    aria-labelledby="tree-nav-demo-heading"
                >
                    <h2 id="tree-nav-demo-heading">{trail().at(-1)?.label}</h2>
                    <p>
                        In:{" "}
                        {trail()
                            .map((p) => p.label)
                            .join(" › ")}
                    </p>
                    <p>The page would be here.</p>
                </section>
            </div>
        </main>
    );
}
