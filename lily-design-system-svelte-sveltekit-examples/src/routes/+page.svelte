<script lang="ts">
    import Header from "#lib/components/Header/Header.svelte";
    import Footer from "#lib/components/Footer/Footer.svelte";
    import NavigationMenu from "#lib/components/NavigationMenu/NavigationMenu.svelte";

    const examples = [
        {
            href: "/book-an-appointment",
            title: "Book an Appointment",
            description:
                "Flagship multi-step wizard: reason, date and time, details, review, confirmation",
        },
        {
            href: "/color-picker",
            title: "Colour Picker",
            description:
                "Recent colours, a palette of named swatches, and exact entry by hex, name, HSL, HSB, RGB or CMYK",
        },
        {
            href: "/contact-form",
            title: "Contact Form",
            description: "Form inputs, validation, and error handling",
        },
        {
            href: "/dashboard",
            title: "Dashboard",
            description: "Cards, tables, progress indicators, and data display",
        },
        {
            href: "/dialog-flow",
            title: "Dialog Flow",
            description: "Dialogs, drawers, popovers, and overlay patterns",
        },
        {
            href: "/nest-nav",
            title: "Nest Navigation",
            description: "A drawer whose levels open one at a time, with a way back",
        },
        {
            href: "/file-upload-form",
            title: "File Upload Form",
            description: "File inputs, drag-and-drop uploads, and progress",
        },
        {
            href: "/election-information",
            title: "Election Information",
            description:
                "Where to vote without a map or location, a practice ballot, results with no winner until declared",
        },
        {
            href: "/fieldwork",
            title: "Fieldwork",
            description:
                "A fieldworker's offline queue in words, and a district report that counts only what was received",
        },
        {
            href: "/find-patient",
            title: "Find a Patient",
            description:
                "Two identifiers per result, no automatic opening, duplicates side by side",
        },
        {
            href: "/flow-board",
            title: "Clinic Flow Board",
            description: "Statuses and waits in words, nothing blinks, updates only when asked",
        },
        {
            href: "/results-inbox",
            title: "Results Inbox",
            description:
                "Select and act on results together; flags, priority and review state in words",
        },
        {
            href: "/task-board",
            title: "Task Board",
            description: "Move a card by touch with its Move button; drag and keyboard work too",
        },
        {
            href: "/device-pairing",
            title: "Pair a Device",
            description:
                "A pairing code as text beside its QR, a timer that is not live, revoke per device",
        },
        {
            href: "/scheduled-message",
            title: "Send a Message Later",
            description:
                "A chat composer with a send time whose time zone is chosen, never assumed",
        },
        {
            href: "/command-scopes",
            title: "Command Scopes",
            description:
                "A prefix chooses what the command palette searches; the scope is said once",
        },
        {
            href: "/changed-files",
            title: "Files a Reply Changed",
            description:
                "Each file's line counts as text, colour as decoration, one undo per reply",
        },
        {
            href: "/tool-permission",
            title: "Ask Before Acting",
            description:
                "An agent asks before deleting files: the action named, Allow and Deny, a timeout denies",
        },
        {
            href: "/chat-interface",
            title: "Chat Interface",
            description:
                "A scripted conversation: a failed tool call, a reply that streams and can be stopped",
        },
        {
            href: "/handover",
            title: "Handover",
            description:
                "An SBAR handover rehearsal that sends nothing, completed by keyboard alone",
        },
        {
            href: "/button-overflow",
            title: "Button Overflow",
            description: "A tool bar that moves the actions that do not fit into a More menu",
        },
        {
            href: "/task-inbox",
            title: "Task Inbox",
            description: "Clinical tasks by queue, with due dates and overdue in words",
        },
        {
            href: "/medicines-administration",
            title: "Medicines Administration",
            description: "A medicines administration chart where every dose is written in words",
        },
        {
            href: "/motion-recipes",
            title: "Motion Recipes",
            description:
                "A marquee, a changing number, an ease-in on scroll, a theme transition and a terminal, still under reduced motion",
        },
        {
            href: "/navigation-and-menus",
            title: "Navigation & Menus",
            description: "Navigation menus, toolbars, and pagination",
        },
        {
            href: "/volunteering",
            title: "Volunteering",
            description:
                "Applied, confirmed and waiting kept apart; two applicants for the last place; a safe public preview",
        },
        {
            href: "/referral-pathway",
            title: "Referral Pathway",
            description:
                "Who is responsible from referral to discharge, a declined transfer, and a result after discharge",
        },
        {
            href: "/registration",
            title: "Registration",
            description:
                "One name, a partial birth date and a provisional identity; acting for a dependent with whose record in view",
        },
        {
            href: "/report-a-streetlight",
            title: "Report a Streetlight",
            description:
                "A resident's report, a receipt only once accepted, a public view without contact details, and a right of reply",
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
                "Visits recorded offline, confirmed only by their own receipt; a clinic correction shown beside the original",
        },
        {
            href: "/funding",
            title: "Funding",
            description:
                "Pledges in their own currency, grant stages kept apart, and a modelled estimate with its uncertainty",
        },
        {
            href: "/immunization-coverage",
            title: "Immunization Coverage",
            description:
                "A district indicator with its denominator to inspect: zero, missing, not calculated and suppressed kept apart",
        },
        {
            href: "/observations-chart",
            title: "Observations Chart",
            description:
                "A vital sign over time with its data table, a flag in words and an early warning score",
        },
        {
            href: "/page-layout",
            title: "Page Layout",
            description: "Headers, footers, sidebars, and content layout",
        },
        {
            href: "/patient-banner",
            title: "Patient Banner",
            description:
                "Two identifiers, age, allergies that are never blank, and a deceased patient, at every width",
        },
        {
            href: "/patient-dashboard",
            title: "Patient Dashboard",
            description:
                "Never-blank cards with provenance, and a workspace panel that keeps the draft",
        },
        {
            href: "/patient-summary",
            title: "Patient Summary",
            description:
                "An International Patient Summary: allergies, medicines and problems, never blank",
        },
        {
            href: "/rail-nav",
            title: "Rail Navigation",
            description: "One destination list as a sidebar, a folded rail and a mobile drawer",
        },
        {
            href: "/tree-nav",
            title: "Tree Navigation",
            description:
                "A handbook's pages as a tree: one Tab stop, arrows open and close sections",
        },
        {
            href: "/rating-and-feedback",
            title: "Rating & Feedback",
            description: "Star ratings, NPS, face ratings, and RAG status",
        },
        {
            href: "/review-of-systems",
            title: "Review of Systems",
            description:
                "Present, absent or not asked: a symptom never asked about is never denied",
        },
        {
            href: "/rtl-demo",
            title: "RTL Demo",
            description:
                'A real dir="rtl" page in Arabic proving components mirror, not just localize',
        },
        {
            href: "/search-and-filter",
            title: "Search & Filter",
            description: "Search inputs, combobox, tags, and data filtering",
        },
        {
            href: "/settings-page",
            title: "Settings Page",
            description: "Switches, selects, themes, and configuration",
        },
        {
            href: "/tabbed-interface",
            title: "Tabbed Interface",
            description: "Tabs, accordions, tree navigation, and toggles",
        },
        {
            href: "/task-management",
            title: "Task Management",
            description: "Task lists, checklists, editable content, and tags",
        },
        {
            href: "/time-wheels",
            title: "Time with Wheels",
            description: "Two wheel pickers in one fieldset make one time, with form reset",
        },
        {
            href: "/sortable-priorities",
            title: "Put a List in Order",
            description: "A sortable list moved with buttons, focus kept, each move announced",
        },
        {
            href: "/overlay-focus",
            title: "Focus When an Overlay Closes",
            description:
                "A popover, two menus and a dialog, and where focus goes on each way they close",
        },
        {
            href: "/multilingual-preview",
            title: "A Multilingual Preview",
            description:
                "A Welsh page previewing an English message, or both, each language loaded on demand",
        },
        {
            href: "/hidden-text-separators",
            title: "Hidden Text Separators",
            description:
                "Each view's visually hidden label kept apart from its value for a screen reader, in English and Welsh",
        },
        {
            href: "/speech-separators",
            title: "Speech Separators",
            description:
                "A link's hidden new-tab hint and a heading's caption, kept apart for a screen reader in English and Welsh",
        },
        {
            href: "/search-clear",
            title: "A Search Field's Clear Button",
            description:
                "A clear button in the page's language, focus back in the field, ticks kept while filtering",
        },
        {
            href: "/searchable-checklist",
            title: "A Searchable Checklist",
            description:
                "Ticks kept while a search hides them, no matches apart from an empty list, counts in your words",
        },
        {
            href: "/people-picker",
            title: "A People Picker",
            description:
                "A select for a short team, a combobox for everyone, two people with one name told apart",
        },
        {
            href: "/page-header-and-sticky-footer",
            title: "A Page Header and a Sticky Footer",
            description:
                "One heading and one tab stop per action at every width; a footer that collapses, scrolls its notices and steps aside on short screens",
        },
        {
            href: "/app-shell",
            title: "An App Shell",
            description:
                "Skip link, header, navigation in a column or a drawer, main, sidebar and footer; the app supplies the saved width and measured bars",
        },
        {
            href: "/app-shell-top-bar",
            title: "An App Shell With a Top Bar",
            description:
                "The shell's own header: a menu button, the service's name and end controls, with a drawer on a narrow screen",
        },
        {
            href: "/record-comparison",
            title: "Compare Two Versions of a Record",
            description:
                "Two labelled values per field and a choice, stacked on a narrow screen, empty, Welsh and listed values",
        },
        {
            href: "/unsaved-changes",
            title: "A Bar of Unsaved Changes",
            description:
                "A labelled region, not a toolbar: saving, failure and retry said once, focus kept on the button",
        },
        {
            href: "/error-notice",
            title: "An Error Notice",
            description:
                "Nothing until there is an error: one message or field links, announced and focused after a failed send",
        },
        {
            href: "/passwordless-sign-in",
            title: "Sign In Without a Password",
            description:
                "An emailed link or single sign-on: every failure takes focus, then the confirmation does",
        },
        {
            href: "/change-summary",
            title: "A Summary List and a Change Summary",
            description:
                "Terms and values with their own actions, and a list of named changes: added, removed and reordered",
        },
        {
            href: "/lists-and-loading",
            title: "Lists and Loading",
            description:
                "Skeletons and an empty state with one status message, single-link cards, a table row and its card",
        },
        {
            href: "/expandable-rows",
            title: "Expandable Rows and Long Text",
            description:
                "A disclosure per row beside its own actions, and Show more only when the text is clipped",
        },
        {
            href: "/inline-create",
            title: "Inline Creation",
            description:
                "Add by title in place; cancel the full editor and the title and focus come back",
        },
        {
            href: "/tag-editor",
            title: "A Controlled Tag Input",
            description:
                "A refused tag keeps the draft, rename with Cancel, focus kept after removal",
        },
        {
            href: "/outline-editor",
            title: "An Outline Editor",
            description:
                "Rows with ids and depth, refused actions say why, the row followed after a move, Undo",
        },
        {
            href: "/popups-in-a-modal",
            title: "Popups Inside a Modal",
            description: "A list, menu, note and tooltip opened inside a dialog and a drawer",
        },
        {
            href: "/chart-points",
            title: "Step Through a Chart",
            description: "A line chart read a day at a time on its data table, the point ringed",
        },
        {
            href: "/appointment-questions",
            title: "Questions for Your Appointment",
            description:
                "Sortable items holding a text field and a Remove button, focus kept after a remove",
        },
        {
            href: "/timeline-and-cards",
            title: "Timeline & Cards",
            description: "Timelines, avatars, figures, emoji, and tours",
        },
        {
            href: "/ward-board",
            title: "Ward Board",
            description: "Bed states in words, with changes summarised in one status line",
        },
    ];
</script>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Lily Design System</h1>
        <p>Svelte SvelteKit Examples with NHS UK Styles</p>
    </div>
</Header>

<main class="page-wrapper">
    <h2>Example Pages</h2>
    <p>Each page demonstrates multiple headless components styled with NHS UK design tokens.</p>

    <div
        style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;"
    >
        {#each examples as example}
            <article
                class="card"
                style="padding: var(--nhs-space-4);"
            >
                <h3><a href={example.href}>{example.title}</a></h3>
                <p>{example.description}</p>
            </article>
        {/each}
    </div>
</main>

<Footer label="Site footer">
    <div class="page-wrapper">
        <p>
            Lily Design System — MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or
            GPL-3.0
        </p>
    </div>
</Footer>
