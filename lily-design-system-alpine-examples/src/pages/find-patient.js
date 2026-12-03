// Find a patient (tasks.md P30-T4, P53-T11, P59-T2, P59-T3), as an Alpine component on the shared modules. Names are folded the same
// way as the query; an exact NHS number is checked before any search and never reaches the address; a single match is never opened
// by itself; possible duplicates are shown side by side; the results say what was searched. e2e/find-patient.spec.ts checks it.
import { DEMO_PATIENTS, searchKey } from "../../../shared/demo-patients.ts";
import { stripSeparators, validateNhsNumber } from "../../../shared/national-identifiers.ts";
import { formatPartialDate } from "../../../shared/clinical-format.ts";

const NHS_ERRORS = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};
const personKey = (p) => `${p.family}|${p.given}|${p.born}`;

export default (Alpine) =>
    Alpine.data("lilyFindPatient", () => ({
        family: "",
        given: "",
        nhs: "",
        nhsError: "",
        results: null,
        ready: false,
        init() {
            this.ready = true;
        },
        born: (p) => formatPartialDate(p.born, "en-GB", { month: "short" }),
        duplicate(p) {
            return this.results.filter((q) => personKey(q) === personKey(p)).length > 1;
        },
        countWords() {
            const n = this.results.length;
            return n === 0
                ? "No patients match"
                : n === 1
                  ? "1 patient matches"
                  : `${n} patients match`;
        },
        show(results) {
            this.results = results;
            this.$nextTick(() => document.getElementById("find-patient-results-heading")?.focus());
        },
        byName() {
            const f = searchKey(this.family);
            const g = searchKey(this.given);
            this.show(
                DEMO_PATIENTS.filter(
                    (p) =>
                        (!f || searchKey(p.family).startsWith(f)) &&
                        (!g || searchKey(p.given).startsWith(g)),
                ),
            );
        },
        // Exact lookup by NHS number: a number that fails the shared validator is kept as typed, with the reason in words, and
        // finds no one; a valid number matches only its own digits, with or without spaces.
        byNumber() {
            const typed = this.nhs.trim();
            const check =
                typed === "" ? { valid: false, reason: "empty" } : validateNhsNumber(typed);
            if (!check.valid) {
                this.nhsError = NHS_ERRORS[check.reason];
                this.results = null;
                this.$nextTick(() => document.getElementById("nhs-number").focus());
                return;
            }
            this.nhsError = "";
            const digits = stripSeparators(typed);
            this.show(DEMO_PATIENTS.filter((p) => stripSeparators(p.number) === digits));
        },
    }));
