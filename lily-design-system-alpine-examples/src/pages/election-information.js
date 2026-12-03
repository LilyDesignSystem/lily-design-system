// Public participation and election information (tasks.md P54-T6), as an Alpine component. Find where to vote by typing a
// locality, or by location when the browser allows it: a denied or failed location says so and the typed search still works.
// Polling places are a text list with hours, languages and access, not a map. The practice ballot says it is practice to the end.
// Results carry the authority's publication state; a partial count names no winner. e2e/election-information.spec.ts checks it.

const SITES = [
    {
        locality: "Riverside",
        name: "Riverside Library (invented)",
        hours: "07:00 to 22:00",
        languages: "English, Welsh, Polish",
        access: "Step-free; a large-print ballot and a tactile voting device",
        lat: 51.48,
        lon: -3.18,
    },
    {
        locality: "Hillfoot",
        name: "Hillfoot Community Hall (invented)",
        hours: "07:00 to 22:00",
        languages: "English, Welsh",
        access: "Ramp at the side door; seating while you wait",
        lat: 51.52,
        lon: -3.22,
    },
];
// Calendar days, formatted in UTC so they are the same everywhere.
const LONG = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});

export default (Alpine) =>
    Alpine.data("lilyElection", () => ({
        query: "",
        found: null,
        locationMessage: "",
        practiceChoice: "",
        practiceDone: false,
        declared: false,
        areasReported: 12,
        areasTotal: 30,
        tallies: [
            { candidate: "A Candidate (invented)", votes: 4210 },
            { candidate: "B Candidate (invented)", votes: 3980 },
        ],
        proposals: [
            {
                title: "Benches along the river path (invented)",
                steps: [
                    ["2026-05-02", "Submitted by a resident"],
                    ["2026-06-14", "Decision: approved by the parks committee"],
                    ["2026-10-30", "Delivered: six benches installed"],
                ],
            },
            {
                title: "Close Mill Lane to cars on Sundays (invented)",
                steps: [
                    ["2026-05-09", "Submitted by a resident"],
                    [
                        "2026-07-01",
                        "Decision: declined. The lane is the only route to the care home; the committee will look at a crossing instead.",
                    ],
                ],
            },
        ],
        ready: false,
        init() {
            this.ready = true;
        },
        longDate: (iso) => LONG.format(new Date(iso)),
        leader() {
            return [...this.tallies].sort((a, b) => b.votes - a.votes)[0].candidate;
        },
        search() {
            const q = this.query.trim().toLowerCase();
            this.found = SITES.filter(
                (s) => q.length > 0 && s.locality.toLowerCase().startsWith(q),
            );
        },
        useLocation() {
            this.locationMessage = "Finding your location… You can also type your town or area.";
            if (!("geolocation" in navigator)) {
                this.locationMessage =
                    "This browser cannot share your location. Type your town or area instead.";
                return;
            }
            // A browser may never answer if the person ignores its prompt, so the page stops waiting after six seconds.
            let answered = false;
            const giveUp = setTimeout(() => {
                if (!answered)
                    this.locationMessage =
                        "Your location was not shared. Type your town or area instead.";
            }, 6000);
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    answered = true;
                    clearTimeout(giveUp);
                    const d = (s) =>
                        Math.hypot(s.lat - pos.coords.latitude, s.lon - pos.coords.longitude);
                    this.found = [...SITES].sort((a, b) => d(a) - d(b)).slice(0, 1);
                    this.locationMessage = "Showing the polling place nearest your location.";
                },
                () => {
                    answered = true;
                    clearTimeout(giveUp);
                    this.locationMessage =
                        "Your location was not shared. Type your town or area instead.";
                },
                { timeout: 5000 },
            );
        },
        declare() {
            this.declared = true;
            this.areasReported = this.areasTotal;
            this.tallies = [
                { candidate: "A Candidate (invented)", votes: 10120 },
                { candidate: "B Candidate (invented)", votes: 10890 },
            ];
        },
    }));
