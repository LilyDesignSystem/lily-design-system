// The ward board (spec/healthcare-ui item 9, P27-T9; P61-T2), as an Alpine component. A change is summarised in the one status
// line. The snapshot replaces the current board while it is shown, so the page has no live region and no cleaning action then;
// returning puts the current board back, as it was, and focus on the control that opened the snapshot. e2e/ward-board.spec.ts
// checks it.

// NEWS2 bands from the aggregate score alone (a single parameter of 3, which also makes it medium, is not modelled here).
const band = (score) => (score >= 7 ? "High" : score >= 5 ? "Medium" : "Low");

export default (Alpine) =>
    Alpine.data("lilyWardBoard", () => ({
        stateWords: { occupied: "Occupied", cleaning: "Being cleaned", free: "Free" },
        beds: [
            { bed: 1, state: "occupied", patient: "JONES, Mary", score: 1 },
            { bed: 2, state: "occupied", patient: "OKAFOR, Chidi", score: 6 },
            { bed: 3, state: "cleaning" },
            { bed: 4, state: "free" },
        ],
        // The 06:00 snapshot's own frozen data, never derived from the current board.
        past: Object.freeze([
            { bed: 1, state: "occupied", patient: "JONES, Mary", score: 2 },
            { bed: 2, state: "occupied", patient: "OKAFOR, Chidi", score: 3 },
            { bed: 3, state: "cleaning" },
            { bed: 4, state: "occupied", patient: "EXAMPLE, Alexander", score: 0 },
        ]),
        snapshot: false,
        ready: false,
        init() {
            this.ready = true;
        },
        band,
        summary(beds) {
            const count = (state) => beds.filter((b) => b.state === state).length;
            return `${count("free")} free, ${count("cleaning")} being cleaned, of ${beds.length} beds`;
        },
        finishCleaning() {
            for (const b of this.beds) if (b.state === "cleaning") b.state = "free";
        },
        openSnapshot() {
            this.snapshot = true;
            this.$nextTick(() => document.getElementById("ward-board-snapshot-heading")?.focus());
        },
        closeSnapshot() {
            this.snapshot = false;
            this.$nextTick(() => document.getElementById("ward-board-snapshot-open")?.focus());
        },
    }));
