// Volunteer assignments and NGO casework (tasks.md P54-T7), as an Alpine component. Two applicants both see the last place on a
// shift; the organisation's (simulated) server decides, so the second is told the place went first, put on the waiting list with
// their position and offered a real alternative. Open-ended work has no shift. The public preview of a listing never shows the
// contact's details. e2e/volunteering.spec.ts checks it.

const START = [
    {
        id: "pack-6",
        title: "Food bank packing",
        when: "Saturday 6 December, 10:00 to 13:00",
        places: 1,
    },
    {
        id: "pack-13",
        title: "Food bank packing",
        when: "Saturday 13 December, 10:00 to 13:00",
        places: 4,
    },
    { id: "reading", title: "Reading buddy at the library", when: null, places: 3 },
];
const copy = (roles) => roles.map((r) => ({ ...r }));
const APPLICANTS = ["Applicant A", "Applicant B"];

export default (Alpine) =>
    Alpine.data("lilyVolunteering", () => ({
        applicants: APPLICANTS,
        stateWords: { applied: "Applied", confirmed: "Confirmed", waiting: "On the waiting list" },
        // The server's truth. Each applicant's panel shows a copy taken when it loaded, which can be out of date.
        server: copy(START),
        views: Object.fromEntries(APPLICANTS.map((a) => [a, copy(START)])),
        outcomes: {},
        waiting: {},
        published: false,
        ready: false,
        init() {
            this.ready = true;
        },
        roleWords(role) {
            if (role.when === null) return "open-ended, no shift";
            return `${role.when}: ${role.places === 1 ? "1 place left" : `${role.places} places left`}`;
        },
        refresh(who) {
            this.views[who] = copy(this.server);
        },
        apply(who, roleId) {
            const role = this.server.find((r) => r.id === roleId);
            if (role.when === null) {
                // Open-ended work: no shift and no place count to win; a coordinator replies.
                this.outcomes[who] = {
                    state: "applied",
                    words: `Applied for ${role.title}. A coordinator will contact you within a week; there is no shift to book.`,
                };
                return;
            }
            // The server decides, whatever the applicant's copy of the list says.
            if (role.places > 0) {
                role.places -= 1;
                this.outcomes[who] = {
                    state: "confirmed",
                    words: `Confirmed: ${role.title}, ${role.when}.`,
                };
                return;
            }
            const queue = (this.waiting[roleId] ??= []);
            queue.push(who);
            const alternative = this.server.find(
                (r) => r.id !== roleId && r.title === role.title && r.places > 0,
            );
            this.outcomes[who] = {
                state: "waiting",
                words: `The last place on ${role.when} was taken just before you. You are on its waiting list, number ${queue.length}.`,
                alternative,
            };
        },
    }));
