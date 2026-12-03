// A resident report, its receipt and a right of reply (tasks.md P54-T4), as an Alpine component. A postal address or a written
// landmark, an error summary that takes focus, check your answers with what the public sees and what the council receives, and a
// receipt only once the (simulated) service accepts the report. The case's timeline shows a transfer and the resident's reply that
// the repair did not work, which reopens it. A failed confirmation email leaves the case open, and the public view never shows the
// resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.

const STAMP = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
});

export default (Alpine) =>
    Alpine.data("lilyStreetlight", () => ({
        problems: {
            out: "The light is out",
            "day-on": "The light is on during the day",
            damaged: "The column is damaged",
        },
        serviceAccepts: true,
        emailWorks: true,
        step: "report",
        street: "",
        town: "",
        landmark: "",
        problem: "",
        name: "",
        email: "",
        errors: [],
        submitError: "",
        emailWords: "",
        audience: "public",
        open: true,
        timeline: [],
        ready: false,
        init() {
            this.ready = true;
        },
        stamp: (iso) => STAMP.format(new Date(iso + "Z")),
        error(field) {
            return this.errors.find((e) => e[0] === field)?.[1] ?? "";
        },
        where() {
            return (
                [this.street.trim(), this.town.trim()].filter(Boolean).join(", ") ||
                `Near: ${this.landmark.trim()}`
            );
        },
        // Each step's heading takes focus, so a screen reader hears where it is.
        go(step) {
            this.step = step;
            this.$nextTick(() => document.getElementById(`step-${step}-heading`)?.focus());
        },
        check() {
            const errors = [];
            if (!this.street.trim() && !this.landmark.trim())
                errors.push([
                    "street",
                    "Enter a street address, or describe a landmark near the light",
                ]);
            if (!this.problem) errors.push(["problem", "Choose what is wrong with the light"]);
            if (this.email.trim() && !this.email.includes("@"))
                errors.push([
                    "email",
                    "Enter an email address in the correct format, like name@example.com",
                ]);
            this.errors = errors;
            if (errors.length) {
                this.$nextTick(() => document.getElementById("report-error-summary").focus());
                return;
            }
            this.go("check");
        },
        send() {
            if (!this.serviceAccepts) {
                // Nothing was received, so there is no reference and no receipt.
                this.submitError =
                    "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).";
                this.$nextTick(() => document.getElementById("submit-error").focus());
                return;
            }
            this.submitError = "";
            const email = this.email.trim();
            this.emailWords = !email
                ? "No email given, so no email was sent. Keep your reference."
                : this.emailWorks
                  ? `A copy was sent to ${email}.`
                  : "We could not send the email. Your report is still open; keep your reference.";
            this.timeline = [["2026-12-01T09:12", "Reported by a resident"]];
            this.open = true;
            this.go("case");
        },
        repaired() {
            this.timeline.push(["2026-12-04T15:00", "Contractor marked it repaired"]);
            this.open = false;
        },
        notFixed() {
            this.timeline.push([
                "2026-12-05T19:40",
                "Resident replied: the light is still not working. Reopened.",
            ]);
            this.open = true;
        },
    }));
