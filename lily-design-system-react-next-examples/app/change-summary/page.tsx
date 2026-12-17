// A summary list and a change summary (tasks.md P96-T18, ported from the SvelteKit reference in P96-T42; Roadmaps'
// invitation page and publication review are the cases). SummaryList is for terms and values that belong together;
// the ChangeSummary composition is an ordered list of named changes, an addition, a removal and a reorder among them.
// Both share one set of label, value and action styles, a long address keeps its lines, and every action sits in its
// own row and names what it acts on. e2e/change-summary.spec.ts checks it.

import BackLink from "@lily/BackLink";
import SummaryList from "@lily/SummaryList";
import SummaryListItem from "@lily/SummaryListItem";
import ScreenReaderSpan from "@lily/ScreenReaderSpan";
import ChangeSummary, { type NamedChange } from "@/lib/compositions/ChangeSummary";

// The page order, the names and what each change means are the app's (Roadmaps' changedParts).
const changes: NamedChange[] = [
    {
        id: "order-now",
        name: "Now",
        change: "Order changed: Eye care moved from 3rd to 1st",
        kind: "moved",
        action: { label: "Review", href: "#now" },
    },
    {
        id: "rm-104",
        name: "Dental services",
        change: "Removed",
        kind: "removed",
        action: { label: "Review", href: "#rm-104" },
    },
    {
        id: "rm-112",
        name: "Gofal brys",
        lang: "cy",
        change: "Changed: Title, Tags",
        kind: "changed",
    },
    {
        id: "new-1",
        name: "Community pharmacy prescribing",
        change: "Added",
        kind: "added",
        action: { label: "Review", href: "#new-1" },
    },
];

export default function ChangeSummaryPage() {
    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A summary list and a change summary</h1>

            <h2>Your invitation</h2>
            <SummaryList label="Your invitation">
                <SummaryListItem term="Organisation">Digital Health and Care Wales</SummaryListItem>
                <div className="summary-list-item">
                    <dt>Address</dt>
                    <dd>
                        <address>
                            Tŷ Glan-yr-Afon, 21 Cowbridge Road East
                            <br />
                            Caerdydd / Cardiff
                            <br />
                            CF11 9AD
                        </address>
                    </dd>
                    <dd className="summary-list-item-actions">
                        <a href="#address">
                            Change<ScreenReaderSpan>{"\u00a0"}address</ScreenReaderSpan>
                        </a>
                    </dd>
                </div>
                <div className="summary-list-item">
                    <dt>Role</dt>
                    <dd>Editor: can change and publish roadmaps</dd>
                    <dd className="summary-list-item-actions">
                        <a href="#role">
                            Change<ScreenReaderSpan>{"\u00a0"}role</ScreenReaderSpan>
                        </a>
                    </dd>
                </div>
                <SummaryListItem term="Expires">
                    <time dateTime="2027-01-14">14 January 2027</time>
                </SummaryListItem>
            </SummaryList>

            <h2>What changes when you publish</h2>
            <ChangeSummary
                label="What changes when you publish"
                changes={changes}
            />
        </main>
    );
}
