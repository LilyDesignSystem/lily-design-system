import type { Routes } from "@angular/router";

// Explicit route table with plain lazy imports. The route components
// live in src/app/views/ as ordinary standalone components — NOT under
// the Analog pages/*.page.ts convention. Two independent failures made
// the conventional wiring untrustworthy here:
//
//   1. Analog's `analog-glob-routes` injects file routes by a brittle
//      string replace on `@analogjs/router` that other transforms can
//      break, leaving the route set silently empty in every mode
//      (upstream: analogjs/analog#2498).
//   2. Even a self-owned `import.meta.glob` over `pages/**/*.page.ts`
//      resolves each module as EMPTY (zero exports) in the production
//      build — the plugin claims `.page.ts` files regardless of who
//      imports them.
//
// Plain paths and plain imports side-step both. Keep this table in
// sync with src/app/views/ (one route per view; `bin/test` counts the
// registry, Playwright exercises every route).
export const routes: Routes = [
    { path: "", loadComponent: () => import("./views/home").then((m) => m.default) },
    {
        path: "components",
        loadComponent: () => import("./views/components-index").then((m) => m.default),
    },
    {
        path: "components/:slug",
        loadComponent: () => import("./views/component-detail").then((m) => m.default),
    },
    {
        path: "book-an-appointment",
        loadComponent: () => import("./views/book-an-appointment").then((m) => m.default),
    },
    {
        path: "contact-form",
        loadComponent: () => import("./views/contact-form").then((m) => m.default),
    },
    { path: "dashboard", loadComponent: () => import("./views/dashboard").then((m) => m.default) },
    {
        path: "nest-nav",
        loadComponent: () => import("./views/nest-nav").then((m) => m.default),
    },
    {
        path: "popups-in-a-modal",
        loadComponent: () => import("./views/popups-in-a-modal").then((m) => m.default),
    },
    {
        path: "sortable-priorities",
        loadComponent: () => import("./views/sortable-priorities").then((m) => m.default),
    },
    {
        path: "rail-nav",
        loadComponent: () => import("./views/rail-nav").then((m) => m.default),
    },
    {
        path: "tree-nav",
        loadComponent: () => import("./views/tree-nav").then((m) => m.default),
    },
    {
        path: "dialog-flow",
        loadComponent: () => import("./views/dialog-flow").then((m) => m.default),
    },
    {
        path: "demos/actions",
        loadComponent: () => import("./views/actions").then((m) => m.default),
    },
    {
        path: "demos/tree-and-overflow",
        loadComponent: () => import("./views/tree-and-overflow").then((m) => m.default),
    },
    {
        path: "demos/composed-inputs",
        loadComponent: () => import("./views/composed-inputs").then((m) => m.default),
    },
    {
        path: "demos/modals",
        loadComponent: () => import("./views/modals").then((m) => m.default),
    },
    {
        path: "demos/modals-open",
        loadComponent: () => import("./views/modals-open").then((m) => m.default),
    },
    {
        path: "demos/disclosures",
        loadComponent: () => import("./views/disclosures").then((m) => m.default),
    },
    {
        path: "file-upload-form",
        loadComponent: () => import("./views/file-upload-form").then((m) => m.default),
    },
    {
        path: "find-patient",
        loadComponent: () => import("./views/find-patient").then((m) => m.default),
    },
    {
        path: "flow-board",
        loadComponent: () => import("./views/flow-board").then((m) => m.default),
    },
    {
        path: "observations-chart",
        loadComponent: () => import("./views/observations-chart").then((m) => m.default),
    },
    {
        path: "immunization-coverage",
        loadComponent: () => import("./views/immunization-coverage").then((m) => m.default),
    },
    {
        path: "fieldwork",
        loadComponent: () => import("./views/fieldwork").then((m) => m.default),
    },
    {
        path: "community-visits",
        loadComponent: () => import("./views/community-visits").then((m) => m.default),
    },
    {
        path: "booking-change",
        loadComponent: () => import("./views/booking-change").then((m) => m.default),
    },
    {
        path: "report-a-streetlight",
        loadComponent: () => import("./views/report-a-streetlight").then((m) => m.default),
    },
    {
        path: "volunteering",
        loadComponent: () => import("./views/volunteering").then((m) => m.default),
    },
    {
        path: "referral-pathway",
        loadComponent: () => import("./views/referral-pathway").then((m) => m.default),
    },
    {
        path: "registration",
        loadComponent: () => import("./views/registration").then((m) => m.default),
    },
    {
        path: "election-information",
        loadComponent: () => import("./views/election-information").then((m) => m.default),
    },
    {
        path: "funding",
        loadComponent: () => import("./views/funding").then((m) => m.default),
    },
    {
        path: "chat-interface",
        loadComponent: () => import("./views/chat-interface").then((m) => m.default),
    },
    {
        path: "handover",
        loadComponent: () => import("./views/handover").then((m) => m.default),
    },
    {
        path: "navigation-and-menus",
        loadComponent: () => import("./views/navigation-and-menus").then((m) => m.default),
    },
    {
        path: "page-layout",
        loadComponent: () => import("./views/page-layout").then((m) => m.default),
    },
    {
        path: "patient-summary",
        loadComponent: () => import("./views/patient-summary").then((m) => m.default),
    },
    {
        path: "rating-and-feedback",
        loadComponent: () => import("./views/rating-and-feedback").then((m) => m.default),
    },
    {
        path: "results-inbox",
        loadComponent: () => import("./views/results-inbox").then((m) => m.default),
    },
    { path: "rtl-demo", loadComponent: () => import("./views/rtl-demo").then((m) => m.default) },
    {
        path: "hidden-text-separators",
        loadComponent: () => import("./views/hidden-text-separators").then((m) => m.default),
    },
    {
        path: "search-and-filter",
        loadComponent: () => import("./views/search-and-filter").then((m) => m.default),
    },
    {
        path: "settings-page",
        loadComponent: () => import("./views/settings-page").then((m) => m.default),
    },
    {
        path: "tabbed-interface",
        loadComponent: () => import("./views/tabbed-interface").then((m) => m.default),
    },
    {
        path: "task-management",
        loadComponent: () => import("./views/task-management").then((m) => m.default),
    },
    {
        path: "timeline-and-cards",
        loadComponent: () => import("./views/timeline-and-cards").then((m) => m.default),
    },
    {
        path: "angular-forms",
        loadComponent: () => import("./views/angular-forms").then((m) => m.default),
    },
    {
        path: "ward-board",
        loadComponent: () => import("./views/ward-board").then((m) => m.default),
    },
];
