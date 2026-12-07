"use client";

// Rail navigation (tasks.md P70-T2): one destination list shown as an expanded sidebar, folded to icons, and on a narrow
// screen inside a Drawer. The application keeps the data, the breakpoint, the search and the open state; the rail keeps
// each link's name, revealed label and focus. e2e/rail-nav.spec.ts checks it in real browsers.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Button from "@lily/Button";
import Drawer from "@lily/Drawer";
import IconButton from "@lily/IconButton";
import RailLink from "@lily/RailLink";
import RailNav from "@lily/RailNav";
import SearchInput from "@lily/SearchInput";
import Tooltip from "@lily/Tooltip";

type Destination = {
    href: string;
    label: string;
    icon?: string;
    initials?: string;
    current?: boolean;
};

// To add a destination, add one entry: it appears in all three layouts.
const destinations: Destination[] = [
    {
        href: "#roadmaps",
        label: "Roadmaps",
        icon: "M2 4l4-2 4 2 4-2v10l-4 2-4-2-4 2z",
        current: true,
    },
    { href: "#releases", label: "Releases", icon: "M8 2v8M5 7l3 3 3-3M3 13h10" },
    { href: "#feedback", label: "Feedback", icon: "M2 3h12v8H7l-3 3v-3H2z" },
    { href: "#team-settings", label: "Team settings", initials: "TS" },
];

function Drawing({ path }: { path: string }): ReactNode {
    return (
        <svg
            viewBox="0 0 16 16"
            width="1.25rem"
            height="1.25rem"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={path} />
        </svg>
    );
}

const css = `
/* The breakpoint is the application's. Narrow first: a menu button, no sidebar. */
.rail-demo-sidebar { display: none; }
.rail-demo-content { min-inline-size: 0; }
@media (min-width: 48rem) {
    .rail-demo-menu { display: none; }
    .rail-demo { display: flex; align-items: flex-start; gap: 1.5rem; }
    .rail-demo-sidebar { display: block; flex: 0 0 auto; }
}
`;

export default function RailNavPage() {
    const [expanded, setExpanded] = useState(true);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [query, setQuery] = useState("");
    const focusSearch = useRef(false);

    const matching = destinations.filter((d) =>
        d.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    );

    // One action: expand the rail, then put the caret in the field it now shows.
    useEffect(() => {
        if (expanded && focusSearch.current) {
            focusSearch.current = false;
            document.getElementById("sidebar-search")?.focus();
        }
    }, [expanded]);

    function search() {
        focusSearch.current = true;
        setExpanded(true);
    }

    function follow(event: React.MouseEvent) {
        // A link opened in a new tab or window leaves the drawer as it is.
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setDrawerOpen(false);
    }

    // The one destination list: the sidebar and the drawer both render it.
    const links = (list: Destination[]) => (
        <ul>
            {list.map((d) => (
                <li key={d.href}>
                    <RailLink
                        href={d.href}
                        label={d.label}
                        initials={d.initials}
                        current={d.current}
                        icon={d.icon ? <Drawing path={d.icon} /> : undefined}
                        onClick={follow}
                    />
                </li>
            ))}
        </ul>
    );

    return (
        <main className="page-wrapper">
            <style>{css}</style>
            <h1>Rail navigation</h1>
            <p>
                One list of destinations. On a wide screen it is a sidebar that folds to icons;
                folded, an icon shows its label on hover or keyboard focus. On a narrow screen the
                same list opens in a drawer.
            </p>

            <div className="rail-demo-menu">
                <Button onClick={() => setDrawerOpen(true)}>Menu</Button>
            </div>

            <div className="rail-demo">
                <div className="rail-demo-sidebar">
                    <RailNav
                        label="Product"
                        expandLabel="Expand navigation"
                        collapseLabel="Collapse navigation"
                        expanded={expanded}
                        onExpandedChange={setExpanded}
                    >
                        {expanded ? (
                            <>
                                <label
                                    className="label"
                                    htmlFor="sidebar-search"
                                >
                                    Search destinations
                                </label>
                                <SearchInput
                                    label="Search destinations"
                                    id="sidebar-search"
                                    value={query}
                                    onChange={setQuery}
                                />
                            </>
                        ) : (
                            <>
                                <IconButton
                                    label="Search destinations"
                                    id="sidebar-search-button"
                                    onClick={search}
                                >
                                    <Drawing path="M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM11 11l3 3" />
                                </IconButton>
                                {/* The button is already named; the tooltip is for sighted users only. */}
                                <Tooltip
                                    label="Search destinations"
                                    triggerId="sidebar-search-button"
                                    aria-hidden="true"
                                />
                            </>
                        )}
                        {/* Folded, there is no field to read the filter from, so every destination shows. */}
                        {links(expanded ? matching : destinations)}
                    </RailNav>
                </div>

                <div className="rail-demo-content">
                    {destinations.map((d) => (
                        <section
                            key={d.href}
                            id={d.href.slice(1)}
                        >
                            <h2>{d.label}</h2>
                            <p>The {d.label.toLocaleLowerCase()} page would be here.</p>
                        </section>
                    ))}
                </div>
            </div>

            <Drawer
                label="Menu"
                open={drawerOpen}
                onChange={setDrawerOpen}
            >
                <Button onClick={() => setDrawerOpen(false)}>Close</Button>
                <RailNav
                    label="Product"
                    collapsible={false}
                >
                    <label
                        className="label"
                        htmlFor="drawer-search"
                    >
                        Search destinations
                    </label>
                    <SearchInput
                        label="Search destinations"
                        id="drawer-search"
                        value={query}
                        onChange={setQuery}
                    />
                    {links(matching)}
                </RailNav>
            </Drawer>
        </main>
    );
}
