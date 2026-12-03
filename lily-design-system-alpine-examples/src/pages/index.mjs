// The composed pages: journeys that use several components together, ported from the SvelteKit reference as Alpine
// components (tasks.md P53, P54, P59, P61). Each page is src/pages/{slug}.html, built into /{slug}/ by build.mjs, with its behaviour
// in src/pages/{slug}.js, an Alpine.data component that app.js registers. Words are this layer's, in the same props-like names a
// consumer would translate; every person, place and figure is invented.

export const PAGES = [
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
];
