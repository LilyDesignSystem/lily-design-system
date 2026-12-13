// The composed pages: journeys that use several components together, ported from the SvelteKit reference as Alpine
// components (tasks.md P53, P54, P59, P61). Each page is src/pages/{slug}.html, built into /{slug}/ by build.mjs, with its behaviour
// in src/pages/{slug}.js, an Alpine.data component that app.js registers. Words are this layer's, in the same props-like names a
// consumer would translate; every person, place and figure is invented.

export const PAGES = [
    {
        slug: "nest-nav",
        title: "Nest navigation",
        description: "A drawer whose levels open one at a time, with a way back",
    },
    {
        slug: "rail-nav",
        title: "Rail navigation",
        description: "One destination list as a sidebar, a folded rail and a mobile drawer",
    },
    {
        slug: "popups-in-a-modal",
        title: "Popups inside a modal",
        description:
            "A select, combobox, menu, popover and tooltip inside a dialog and a drawer; Escape closes the popup first",
    },
    {
        slug: "sortable-priorities",
        title: "Put a list in order",
        description: "A sortable list moved with buttons, focus kept, each move announced",
    },
    {
        slug: "tree-nav",
        title: "Tree navigation",
        description: "A handbook's pages as a tree: one Tab stop, arrows open and close sections",
    },
    {
        slug: "funding",
        title: "Funding",
        description:
            "Pledges in their own currency, grant stages never added together, and an estimate with its uncertainty",
    },
    {
        slug: "handover",
        title: "Handover rehearsal",
        description:
            "An SBAR handover that sends nothing and says so, with a draft kept per patient",
    },
    {
        slug: "registration",
        title: "Registration",
        description:
            "One-name and year-only patients, duplicates kept apart, and acting for a dependent",
    },
    {
        slug: "volunteering",
        title: "Volunteering",
        description:
            "Two applicants for the last place: one confirmed, the other on a waiting list with a real alternative",
    },
    {
        slug: "referral-pathway",
        title: "Referral pathway",
        description:
            "Who is responsible from referral to discharge, with the bed kept until a move is confirmed",
    },
    {
        slug: "election-information",
        title: "Election information",
        description:
            "Where to vote, a practice ballot that says so, and results that name no early winner",
    },
    {
        slug: "booking-change",
        title: "A booking that changes",
        description:
            "Patient and clerk views of one appointment: a failed move, the original kept, the interpreter apart",
    },
    {
        slug: "fieldwork",
        title: "Fieldwork",
        description:
            "A fieldworker's offline queue and a district report that counts only what arrived",
    },
    {
        slug: "immunization-coverage",
        title: "Immunization coverage",
        description:
            "A population indicator with its denominator, four kinds of blank, and suppression kept everywhere",
    },
    {
        slug: "community-visits",
        title: "Community visits",
        description:
            "A visit complete only when the server confirms that visit, through lost receipts and going offline",
    },
    {
        slug: "report-a-streetlight",
        title: "Report a streetlight",
        description:
            "An address or a landmark, two previews, a receipt only once accepted, and a reply that reopens the case",
    },
    {
        slug: "ward-board",
        title: "Ward board",
        description:
            "Bed states in words, one status line for changes, and a read-only historical snapshot",
    },
    {
        slug: "flow-board",
        title: "Clinic flow board",
        description:
            "Statuses in words, an overdue wait said, nothing blinking, and changes only on Refresh",
    },
    {
        slug: "results-inbox",
        title: "Results inbox",
        description:
            "Real checkboxes with a mixed select-all, bulk actions said once, and flags in words",
    },
    {
        slug: "observations-chart",
        title: "Observations chart",
        description:
            "One list of readings drives the headline, chart and table; a dictated reading added only on Confirm",
    },
    {
        slug: "find-patient",
        title: "Find a patient",
        description:
            "Search by name or an exact NHS number; two identifiers on every result, and a single match never opened for you",
    },
    {
        slug: "patient-summary",
        title: "Patient summary",
        description:
            "The three IPS sections, each with a reason when empty, and one patient everywhere on the page",
    },
    {
        slug: "chat-interface",
        title: "Chat interface",
        description:
            "A scripted conversation: a failed tool call in words, a streaming reply announced once, and Stop",
    },
    {
        slug: "page-layout",
        title: "Page layout",
        description: "A breadcrumb trail and a grail layout with side navigation",
    },
    {
        slug: "dashboard",
        title: "Dashboard",
        description: "Sprint progress, build status and a task table, counted from one task list",
    },
    {
        slug: "settings-page",
        title: "Settings page",
        description:
            "Switches, a language select and a radio group, saved with a confirmation that is announced",
    },
    {
        slug: "contact-form",
        title: "Contact form",
        description:
            "Hints, inline errors and an error summary that takes focus, then a confirmation",
    },
    {
        slug: "dialog-flow",
        title: "Dialog flow",
        description:
            "A confirm dialog, an alert dialog, a help drawer, and a session timeout that a late answer cannot undo",
    },
    {
        slug: "file-upload-form",
        title: "File upload form",
        description:
            "Choose files, remove any before sending, and a progress bar and confirmation for the upload",
    },
    {
        slug: "navigation-and-menus",
        title: "Navigation and menus",
        description:
            "A navigation menu, a keyboard menu bar with popover menus, a toolbar with roving focus, and a disclosed mobile menu",
    },
    {
        slug: "rating-and-feedback",
        title: "Rating and feedback",
        description:
            "Star, face and recommendation ratings as native radio groups, and a summary of what was sent",
    },
    {
        slug: "search-and-filter",
        title: "Search and filter",
        description:
            "A product search, a keyboard category combobox, removable filter tags and a counted result table",
    },
    {
        slug: "tabbed-interface",
        title: "Tabbed interface",
        description: "Tabs on the WAI-ARIA pattern, each panel an accordion of notifications",
    },
    {
        slug: "task-management",
        title: "Task management",
        description:
            "A task list with progress, an add form, a filter for completed tasks and a priority overview",
    },
    {
        slug: "timeline-and-cards",
        title: "Timeline and cards",
        description:
            "Milestones filtered by a date range, each a card with its status in words, and a summary",
    },
    {
        slug: "rtl-demo",
        title: "RTL demo",
        description:
            "A right-to-left page in Arabic: breadcrumb, table, pagination and a form, laid out by logical properties",
    },
    {
        slug: "book-an-appointment",
        title: "Book an appointment",
        description:
            "A five-step booking with validation at every step, check your answers, and starting again behind a question",
    },
];
