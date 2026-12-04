// Book an appointment (plan P6-T3, docs/patterns/book-an-appointment.md; P57-T1), as an Alpine component: a five-step booking on one
// page, validation at each step with an error summary that takes focus, check your answers with Change links back to each step,
// and starting again behind a question that keeps or clears the answers. Each step change moves focus to the new step's heading,
// since a one-page flow has no navigation for a screen reader to announce. Nothing is sent. e2e/book-an-appointment.spec.ts
// checks it.

const blank = () => ({
    reason: "",
    detail: "",
    date: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    support: false,
    confirmed: false,
});
// The date where the person is. toISOString() would give the date in UTC, which is a day out around midnight.
const todayIso = () => {
    const now = new Date();
    const two = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};

export default (Alpine) =>
    Alpine.data("lilyBookAnAppointment", () => ({
        reasons: {
            routine: "Routine check-up",
            "follow-up": "Follow-up appointment",
            vaccination: "Vaccination",
            other: "Something else",
        },
        times: {
            morning: "Morning (8am to 12pm)",
            afternoon: "Afternoon (12pm to 4pm)",
            evening: "Evening (4pm to 6pm)",
        },
        stepLabels: ["Reason", "Date and time", "Your details", "Check your answers"],
        step: 0,
        a: blank(),
        errors: [],
        reference: "",
        today: todayIso,
        error(id) {
            return this.errors.find((e) => e.id === id)?.message ?? "";
        },
        reasonWords() {
            if (!this.a.reason) return "Not answered";
            const detail =
                this.a.reason === "other" && this.a.detail.trim()
                    ? `: ${this.a.detail.trim()}`
                    : "";
            return this.reasons[this.a.reason] + detail;
        },
        go(step) {
            this.errors = [];
            this.step = step;
            this.$nextTick(() => document.getElementById(`step-${step}-heading`)?.focus());
        },
        validate(step) {
            const a = this.a;
            const e = [];
            if (step === 1) {
                if (!a.reason)
                    e.push({
                        id: "reason",
                        message: "Select a reason for your appointment",
                        focusId: "reason-routine",
                    });
                else if (a.reason === "other" && !a.detail.trim())
                    e.push({
                        id: "reason-other-detail",
                        message: "Enter details about your appointment",
                        focusId: "reason-other-detail",
                    });
            } else if (step === 2) {
                if (!a.date)
                    e.push({
                        id: "appointment-date",
                        message: "Enter your preferred date",
                        focusId: "appointment-date",
                    });
                else if (a.date < todayIso())
                    e.push({
                        id: "appointment-date",
                        message: "Enter a date that is today or in the future",
                        focusId: "appointment-date",
                    });
                if (!a.time)
                    e.push({
                        id: "appointment-time",
                        message: "Select a preferred time of day",
                        focusId: "appointment-time",
                    });
            } else if (step === 3) {
                if (!a.name.trim())
                    e.push({
                        id: "full-name",
                        message: "Enter your full name",
                        focusId: "full-name",
                    });
                if (!a.email.trim())
                    e.push({ id: "email", message: "Enter your email address", focusId: "email" });
                else if (!a.email.includes("@"))
                    e.push({
                        id: "email",
                        message: "Enter an email address in the correct format",
                        focusId: "email",
                    });
            } else if (step === 4 && !a.confirmed) {
                e.push({
                    id: "confirmed-accurate",
                    message: "Confirm that the information above is correct",
                    focusId: "confirmed-accurate",
                });
            }
            return e;
        },
        next(step) {
            const errors = this.validate(step);
            if (errors.length === 0) return this.go(step + 1);
            this.errors = errors;
            this.$nextTick(() => document.getElementById("booking-error-summary").focus());
        },
        book() {
            const errors = this.validate(4);
            if (errors.length) {
                this.errors = errors;
                this.$nextTick(() => document.getElementById("booking-error-summary").focus());
                return;
            }
            this.reference = `APT-${Math.floor(100000 + Math.random() * 900000)}`;
            this.go(5);
        },
        startOver() {
            this.a = blank();
            this.reference = "";
            this.go(0);
        },
    }));
