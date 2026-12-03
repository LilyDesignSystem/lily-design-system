// The results inbox (tasks.md P40-T7), as an Alpine component. Rows are chosen with real checkboxes and a select-all whose mixed
// state shows "some"; the bulk actions are buttons named for what they do. A change is summarised once in the status line and
// focus stays on the button. e2e/results-inbox.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyResultsInbox", () => ({
        // The reviewer is the signed-in clinician; the time is when the button was pressed. Both are the application's.
        reviewer: "Dr A. Rahman",
        results: [
            {
                id: "r1",
                name: "JONES, Mary",
                details: "Born 4 Mar 1958, NHS number 943 476 5919",
                test: "Potassium",
                value: "5.9",
                unit: "mmol/L",
                flag: "H",
                range: "3.5–5.3",
                at: "08:12",
                priority: "urgent",
                reviewed: false,
            },
            {
                id: "r2",
                name: "OKAFOR, Chidi",
                details: "Born 12 Jul 1990, NHS number 943 476 5870",
                test: "Haemoglobin",
                value: "131",
                unit: "g/L",
                flag: "N",
                range: "130–170",
                at: "08:40",
                priority: "routine",
                reviewed: false,
            },
            {
                id: "r3",
                name: "NGUYEN, Linh",
                details: "Born 30 Sep 1977, NHS number 943 476 5900",
                test: "Sodium",
                value: "128",
                unit: "mmol/L",
                flag: "L",
                range: "133–146",
                at: "09:05",
                priority: "routine",
                reviewed: false,
            },
        ],
        selected: [],
        summary: "",
        ready: false,
        init() {
            this.ready = true;
        },
        picked() {
            return this.results.filter((r) => this.selected.includes(r.id));
        },
        act(apply, words) {
            const picked = this.picked();
            if (picked.length === 0) {
                this.summary = "Select at least one result first.";
                return false;
            }
            picked.forEach(apply);
            this.summary = `${picked.length} marked as ${words}.`;
            return true;
        },
        markReviewed() {
            if (this.act((r) => (r.reviewed = true), "reviewed")) this.selected = [];
        },
        markUrgent() {
            this.act((r) => (r.priority = "urgent"), "urgent");
        },
    }));
