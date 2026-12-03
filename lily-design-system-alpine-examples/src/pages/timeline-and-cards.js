// Timeline and cards, as an Alpine component: milestones filtered by a date range, each a card whose date is a <time> formatted by
// Intl from its ISO date and whose status is in words, a status message counting what is shown, and a summary of all of them.
// e2e/timeline-and-cards.spec.ts checks it.

const LONG = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});

export default (Alpine) =>
    Alpine.data("lilyTimeline", () => ({
        milestones: [
            {
                date: "2025-01-10",
                title: "Project kickoff",
                description: "Initial planning session and team onboarding.",
                status: "success",
            },
            {
                date: "2025-03-01",
                title: "Alpha release",
                description: "Core features shipped to internal testers.",
                status: "success",
            },
            {
                date: "2025-06-15",
                title: "Beta launch",
                description: "Public beta with feedback collection enabled.",
                status: "warning",
            },
            {
                date: "2025-09-01",
                title: "General availability",
                description: "Production release to all customers.",
                status: "default",
            },
        ],
        statusWords: { success: "Completed", warning: "In progress", default: "Planned" },
        start: "2025-01-01",
        end: "2025-12-31",
        longDate: (iso) => LONG.format(new Date(iso)),
        // ISO dates compare as strings; an empty bound is open.
        shown() {
            return this.milestones.filter(
                (m) => (!this.start || m.date >= this.start) && (!this.end || m.date <= this.end),
            );
        },
        countWords() {
            const n = this.shown().length;
            return `Showing ${n} of ${this.milestones.length} milestones`;
        },
    }));
