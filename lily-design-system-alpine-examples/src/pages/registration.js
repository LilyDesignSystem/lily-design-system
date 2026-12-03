// Registration beyond a known national identity, and delegated access (tasks.md P53-T5), as an Alpine component. An invented
// local register: one-name and year-only patients with nothing invented to fill a gap, each identifier with its issuer and how it
// was checked, possible duplicates kept apart for a person to review. A representative acting for a dependent sees whose record is
// open in the heading and every confirmation. e2e/registration.spec.ts checks it.

const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];
const REGISTER = [
    {
        key: "p1",
        names: ["Amara"],
        year: 1987,
        provisional: true,
        id: {
            kind: "Hospital number",
            value: "RH-004213",
            issuer: "Riverside Hospital (invented)",
            check: "Issued here at registration",
        },
    },
    {
        key: "p2",
        names: ["Amara"],
        year: 1987,
        month: 6,
        provisional: true,
        duplicateOf: "p1",
        id: {
            kind: "Clinic number",
            value: "HC-118",
            issuer: "Hillfoot Clinic (invented)",
            check: "Not checked against a document",
        },
    },
    {
        key: "p3",
        names: ["João", "Silva"],
        year: 1990,
        month: 3,
        provisional: false,
        id: {
            kind: "Passport",
            value: "CB123456 (invented)",
            issuer: "Portugal",
            check: "Seen by the registrar",
        },
    },
];

export default (Alpine) =>
    Alpine.data("lilyRegistration", () => ({
        name: "",
        year: "",
        results: null,
        actingFor: "self",
        shared: "",
        ready: false,
        init() {
            this.ready = true;
        },
        nameWords: (p) => (p.names.length === 1 ? `${p.names[0]} (one name)` : p.names.join(" ")),
        bornWords: (p) =>
            p.month ? `${MONTHS[p.month - 1]} ${p.year} (day not known)` : `${p.year} (year only)`,
        hasDuplicate: (p) =>
            Boolean(p.duplicateOf) || REGISTER.some((q) => q.duplicateOf === p.key),
        countWords() {
            const n = this.results.length;
            return n === 0 ? "No one matches" : n === 1 ? "1 record matches" : `${n} records match`;
        },
        search() {
            const n = this.name.trim().toLowerCase();
            const y = this.year.trim();
            this.results = REGISTER.filter(
                (p) =>
                    (!n || p.names.some((x) => x.toLowerCase().startsWith(n))) &&
                    (!y || String(p.year) === y),
            );
            // Focus moves to the count, so a screen reader hears how many matched.
            this.$nextTick(() => document.getElementById("registration-results-heading")?.focus());
        },
        child() {
            return this.actingFor === "child";
        },
        whose() {
            return this.child() ? "Ama Example's" : "your";
        },
        share() {
            this.shared = `Shared ${this.whose()} immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.`;
        },
    }));
