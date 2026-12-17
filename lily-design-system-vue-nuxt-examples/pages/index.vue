<script setup lang="ts">
const examples = [
    {
        href: "/book-an-appointment",
        title: "Book an Appointment",
        description:
            "Flagship multi-step wizard: reason, date and time, details, review, confirmation",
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
        href: "/rail-nav",
        title: "Rail Navigation",
        description: "One destination list as a sidebar, a folded rail and a mobile drawer",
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
        href: "/hidden-text-separators",
        title: "Hidden Text Separators",
        description: "Each view's hidden label kept apart from its value for a screen reader",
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
];
</script>

<template>
    <main class="page-wrapper">
        <h1>Lily Design System</h1>
        <p>Vue Nuxt.js examples with NHS UK design system styles.</p>
        <h2>Examples</h2>
        <ul>
            <li
                v-for="ex in examples"
                :key="ex.href"
            >
                <NuxtLink :to="ex.href"
                    ><strong>{{ ex.title }}</strong></NuxtLink
                >
                <br />
                <span>{{ ex.description }}</span>
            </li>
        </ul>
    </main>
</template>
