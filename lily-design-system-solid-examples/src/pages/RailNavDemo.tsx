import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, flush } from "solid-js";
import {
    BackLink,
    Button,
    Drawer,
    IconButton,
    RailLink,
    RailNav,
    SearchInput,
    Tooltip,
} from "@lilydesignsystem/solid-headless";

// Rail navigation (tasks.md P67-T5, P70-T2), ported from the SvelteKit reference: one destination list shown as an
// expanded sidebar, folded to icons, and on a narrow screen inside a Drawer. The application keeps the data, the
// breakpoint, the search and the open state; the rail keeps each link's name, revealed label and focus.
// e2e/rail-nav.spec.ts checks it in real browsers.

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

function Drawing(props: { path: string }): JSX.Element {
    return (
        <svg
            viewBox="0 0 16 16"
            width="1.25rem"
            height="1.25rem"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d={props.path} />
        </svg>
    );
}

export default function RailNavDemo(): JSX.Element {
    const [expanded, setExpanded] = createSignal(true);
    const [drawerOpen, setDrawerOpen] = createSignal(false);
    const [query, setQuery] = createSignal("");

    const matching = () =>
        destinations.filter((d) =>
            d.label.toLocaleLowerCase().includes(query().toLocaleLowerCase()),
        );

    // One action: expand the rail, then put the caret in the field it now shows.
    function search() {
        setExpanded(true);
        flush();
        document.getElementById("sidebar-search")?.focus();
    }

    function follow(event: MouseEvent) {
        // A link opened in a new tab or window leaves the drawer as it is.
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setDrawerOpen(false);
    }

    // The one destination list: the sidebar and the drawer both render it.
    const links = (list: () => Destination[]) => (
        <ul>
            <For each={list()}>
                {(destination) => (
                    <li>
                        <RailLink
                            href={destination.href}
                            label={destination.label}
                            initials={destination.initials}
                            current={destination.current}
                            icon={
                                destination.icon ? <Drawing path={destination.icon!} /> : undefined
                            }
                            // Solid Router marks every same-page link current (it ignores the hash); a value the page sets is left alone.
                            aria-current={destination.current ? "page" : "false"}
                            onClick={follow}
                        />
                    </li>
                )}
            </For>
        </ul>
    );

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Rail navigation</h1>
            <p>
                One list of destinations. On a wide screen it is a sidebar that folds to icons;
                folded, an icon shows its label on hover or keyboard focus. On a narrow screen the
                same list opens in a drawer.
            </p>

            <div class="rail-demo-menu">
                <Button onClick={() => setDrawerOpen(true)}>Menu</Button>
            </div>

            <div class="rail-demo">
                <div class="rail-demo-sidebar">
                    <RailNav
                        label="Product"
                        expandLabel="Expand navigation"
                        collapseLabel="Collapse navigation"
                        expanded={expanded()}
                        onExpandedChange={setExpanded}
                    >
                        <Show
                            when={expanded()}
                            fallback={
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
                            }
                        >
                            <label
                                class="label"
                                for="sidebar-search"
                            >
                                Search destinations
                            </label>
                            <SearchInput
                                label="Search destinations"
                                id="sidebar-search"
                                value={query()}
                                onChange={setQuery}
                            />
                        </Show>
                        {/* Folded, there is no field to read the filter from, so every destination shows. */}
                        {links(() => (expanded() ? matching() : destinations))}
                    </RailNav>
                </div>

                <div class="rail-demo-content">
                    <For each={destinations}>
                        {(destination) => (
                            <section id={destination.href.slice(1)}>
                                <h2>{destination.label}</h2>
                                <p>
                                    The {destination.label.toLocaleLowerCase()} page would be here.
                                </p>
                            </section>
                        )}
                    </For>
                </div>
            </div>

            <Drawer
                label="Menu"
                open={drawerOpen()}
                onChange={setDrawerOpen}
            >
                <Button onClick={() => setDrawerOpen(false)}>Close</Button>
                <RailNav
                    label="Product"
                    collapsible={false}
                >
                    <label
                        class="label"
                        for="drawer-search"
                    >
                        Search destinations
                    </label>
                    <SearchInput
                        label="Search destinations"
                        id="drawer-search"
                        value={query()}
                        onChange={setQuery}
                    />
                    {links(matching)}
                </RailNav>
            </Drawer>
        </main>
    );
}
