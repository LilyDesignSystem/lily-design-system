// A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit), as an Alpine component. One invented
// appointment seen by the patient and by a clinic clerk. The patient asks to move it and needs a Welsh interpreter. The first
// alternative is taken by someone else before they accept it, so that rebooking fails and the appointment does not change; the
// second succeeds. The original stays visible as "moved from", the clinic's time zone is said beside every time, and the
// interpreter's status is shown apart from the time. A patient view that cannot load offers a way to recover and never says the
// visit was cancelled. e2e/booking-change.spec.ts checks it.

const FORMAT = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
});
const ORIGINAL = "2026-12-08T10:30:00Z";

export default (Alpine) =>
    Alpine.data("lilyBookingChange", () => ({
        zoneWords: "UK time",
        // Alternative A is taken by another patient between being offered and being accepted (simulated).
        alternatives: [
            { id: "a", at: "2026-12-10T09:00:00Z", available: false },
            { id: "b", at: "2026-12-11T14:00:00Z", available: true },
        ],
        view: "patient",
        patientViewFails: false,
        loaded: true,
        current: ORIGINAL,
        movedFrom: null,
        requested: false,
        choice: "",
        interpreter: "requested",
        outcome: "",
        outcomeIsError: false,
        history: [`Booked for ${FORMAT.format(new Date(ORIGINAL))}`],
        ready: false,
        init() {
            this.ready = true;
        },
        format: (iso) => FORMAT.format(new Date(iso)),
        switchView() {
            this.loaded = !(this.view === "patient" && this.patientViewFails);
        },
        requestMove() {
            this.requested = true;
            this.history.push("Patient asked to move it, with a Welsh interpreter");
        },
        accept() {
            const slot = this.alternatives.find((s) => s.id === this.choice);
            if (!slot) {
                this.outcomeIsError = true;
                this.outcome = "Choose a new time";
                return;
            }
            if (!slot.available) {
                this.outcomeIsError = true;
                this.outcome = `${this.format(slot.at)} was taken before you accepted it. Your appointment has not changed: it is still ${this.format(this.current)}, ${this.zoneWords}.`;
                this.history.push(`Move to ${this.format(slot.at)} failed: taken first`);
                this.choice = "";
                return;
            }
            this.movedFrom = this.current;
            this.current = slot.at;
            this.requested = false;
            this.outcomeIsError = false;
            this.outcome = `Moved to ${this.format(slot.at)}, ${this.zoneWords}`;
            this.history.push(`Moved to ${this.format(slot.at)}`);
            // After a move, focus goes to the appointment's heading, which now says the new time.
            this.$nextTick(() => document.getElementById("booking-heading")?.focus());
        },
    }));
