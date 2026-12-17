import Link from "next/link";

const examples = [
    {
        href: "/book-an-appointment",
        title: "Book an Appointment",
        description:
            "The flagship composed-page pattern: a 5-step GP-appointment wizard composing ~29 components (StepList, Form, RadioGroup, DateInput, SummaryList, SuccessPanel, and more)",
    },
    {
        href: "/booking-change",
        title: "A Booking That Changes",
        description:
            "Patient and clerk views of one appointment: a failed move, the original kept, the interpreter apart",
    },
    {
        href: "/community-visits",
        title: "Community Visits",
        description:
            "Visits recorded offline, each confirmed only by its own receipt, with a clinic correction beside them",
    },
    {
        href: "/contact-form",
        title: "Contact Form",
        description: "Form, Field, TextInput, EmailInput, TextAreaInput, Select, ErrorSummary",
    },
    {
        href: "/dashboard",
        title: "Dashboard",
        description: "Card, Progress, ProgressCircle, Badge, Banner, DataTable",
    },
    {
        href: "/dialog-flow",
        title: "Dialog Flow",
        description: "Dialog, AlertDialog, Drawer, Popover, Tooltip",
    },
    {
        href: "/nest-nav",
        title: "Nest Navigation",
        description: "Drawer, NestNav, NestList, NestButton, NestBackButton",
    },
    {
        href: "/rail-nav",
        title: "Rail Navigation",
        description: "One destination list as a sidebar, a folded rail and a mobile drawer",
    },
    {
        href: "/popups-in-a-modal",
        title: "Popups Inside a Modal",
        description:
            "A select, combobox, menu, popover and tooltip inside a dialog and a drawer; Escape closes the popup first",
    },
    {
        href: "/sortable-priorities",
        title: "Put a List in Order",
        description: "A sortable list moved with buttons, focus kept, each move announced",
    },
    {
        href: "/tree-nav",
        title: "Tree Navigation",
        description: "A handbook's pages as a tree: one Tab stop, arrows open and close sections",
    },
    {
        href: "/election-information",
        title: "Election Information",
        description:
            "Where to vote by typing or location, a practice ballot that says so, and results that name no early winner",
    },
    {
        href: "/fieldwork",
        title: "Fieldwork",
        description:
            "An interview queue with each state in words, and a report that counts only what was received",
    },
    {
        href: "/file-upload-form",
        title: "File Upload Form",
        description: "FileUpload, Progress, Badge, Form, Field",
    },
    {
        href: "/find-patient",
        title: "Find a Patient",
        description:
            "Search by name or an exact NHS number; two identifiers on every result, nothing opened for you",
    },
    {
        href: "/chat-interface",
        title: "Chat Interface",
        description:
            "A scripted conversation: a failed tool call, a reply that streams and can be stopped",
    },
    {
        href: "/flow-board",
        title: "Clinic Flow Board",
        description:
            "Statuses and an overdue wait in words, nothing animated, updated only on Refresh",
    },
    {
        href: "/funding",
        title: "Funding",
        description:
            "Pledges in their own currency, grant stages never added together, and an estimate with its uncertainty",
    },
    {
        href: "/handover",
        title: "Handover Rehearsal",
        description:
            "An SBAR handover that sends nothing and says so, with a draft kept per patient",
    },
    {
        href: "/immunization-coverage",
        title: "Immunization Coverage",
        description:
            "A population indicator with its denominator, four kinds of blank, and suppression kept everywhere",
    },
    {
        href: "/navigation-and-menus",
        title: "Navigation and Menus",
        description: "NavigationMenu, MenuBar, ToolBar, HamburgerMenu",
    },
    {
        href: "/observations-chart",
        title: "Observations Chart",
        description:
            "A vital sign over elapsed time with its data table, a dictated reading reviewed before it is added",
    },
    {
        href: "/page-layout",
        title: "Page Layout",
        description: "SkipLink, Header, Footer, BreadcrumbNav, Sidebar",
    },
    {
        href: "/patient-summary",
        title: "Patient Summary",
        description:
            "An International Patient Summary: allergies, medicines and problems, never blank",
    },
    {
        href: "/rating-and-feedback",
        title: "Rating and Feedback",
        description:
            "FiveStarRatingRadioGroup, FiveFaceRatingRadioGroup, NetPromoterScoreRadioGroup",
    },
    {
        href: "/referral-pathway",
        title: "Referral Pathway",
        description:
            "Who is responsible from referral to discharge, a declined transfer that keeps the bed, and a follow-up owner",
    },
    {
        href: "/registration",
        title: "Registration",
        description:
            "A register for one-name and year-only patients, duplicates kept apart, and acting for a dependent",
    },
    {
        href: "/report-a-streetlight",
        title: "Report a Streetlight",
        description:
            "A resident report with an address or a landmark, a receipt only once accepted, and a right of reply",
    },
    {
        href: "/results-inbox",
        title: "Results Inbox",
        description:
            "Results to review with flags in words, checkboxes with a mixed select-all, bulk actions",
    },
    {
        href: "/rtl-demo",
        title: "RTL Demo",
        description: 'A real dir="rtl" page in Arabic proving components mirror, not just localize',
    },
    {
        href: "/search-and-filter",
        title: "Search and Filter",
        description: "Combobox, SearchInput, TagInputDiv, DataTable",
    },
    {
        href: "/settings-page",
        title: "Settings Page",
        description: "SwitchButton, RadioGroup, Select, Fieldset",
    },
    {
        href: "/tabbed-interface",
        title: "Tabbed Interface",
        description: "TabBar, AccordionNav, Badge",
    },
    {
        href: "/task-management",
        title: "Task Management",
        description: "TaskList, TextInput, CheckboxInput, Badge, Progress",
    },
    {
        href: "/timeline-and-cards",
        title: "Timeline and Cards",
        description: "TimelineList, Card, DateRange, ReviewDate, SummaryList",
    },
    {
        href: "/volunteering",
        title: "Volunteering",
        description:
            "Two applicants for the last place: the server decides, a waiting list, and a real alternative",
    },
    {
        href: "/ward-board",
        title: "Ward Board",
        description: "Bed states in words, one status line for changes, and a read-only snapshot",
    },
    {
        href: "/searchable-checklist",
        title: "A Searchable Checklist",
        description:
            "Assign roadmaps: ticked choices kept while a search hides them, and no-matches apart from an empty list",
    },
    {
        href: "/people-picker",
        title: "A People Picker",
        description:
            "A select for a short team, a combobox for everyone; two people with one name told apart",
    },
    {
        href: "/page-header-and-sticky-footer",
        title: "A Page Header and a Sticky Footer",
        description:
            "One heading and its actions at every width; a footer pinned only on a tall screen, never covering a field",
    },
    {
        href: "/app-shell",
        title: "An App Shell",
        description:
            "A skip link, a foldable navigation column or drawer, main, a sidebar and a footer; focus kept across widths",
    },
    {
        href: "/record-comparison",
        title: "Compare Two Versions of a Record",
        description:
            "Two labelled values per field, stacked when narrow, and a choice that survives a resize",
    },
    {
        href: "/unsaved-changes",
        title: "A Bar of Unsaved Changes",
        description:
            "A labelled region with one status line; focus stays on Publish through saving, failure and retry",
    },
    {
        href: "/change-summary",
        title: "A Summary List and a Change Summary",
        description: "Additions, removals and reorders in words; each action names what it acts on",
    },
    {
        href: "/lists-and-loading",
        title: "Lists and Loading",
        description:
            "Placeholders, an empty state and one status message; a single-link card; a table row and its narrow card",
    },
    {
        href: "/expandable-rows",
        title: "Expandable Rows and Long Text",
        description:
            "A disclosure per row with its own actions beside it; Show more only when the text is clipped",
    },
    {
        href: "/inline-create",
        title: "Inline Creation",
        description:
            "Add by title in place, or open the full editor; cancelling brings the title back",
    },
    {
        href: "/tag-editor",
        title: "A Controlled Tag Input",
        description:
            "Refused tags kept for correcting, rename and remove by keyboard, existing tags offered",
    },
    {
        href: "/outline-editor",
        title: "An Outline Editor",
        description:
            "Lines indented, moved with the lines under them and removed with Undo; refusals say why",
    },
    {
        href: "/speech-separators",
        title: "Speech Separators",
        description: "No-break spaces keep hidden hints and captions apart for a screen reader",
    },
    {
        href: "/hidden-text-separators",
        title: "Hidden Text Separators",
        description: "Each view's hidden label kept apart from its value for a screen reader",
    },
];

export default function HomePage() {
    return (
        <main className="home-page">
            <h1>Lily Design System</h1>
            <p>React Next.js examples with NHS UK design system styles.</p>
            <h2>Examples</h2>
            <ul>
                {examples.map((ex) => (
                    <li key={ex.href}>
                        <Link href={ex.href}>
                            <strong>{ex.title}</strong>
                        </Link>
                        <br />
                        <span>{ex.description}</span>
                    </li>
                ))}
            </ul>
        </main>
    );
}
