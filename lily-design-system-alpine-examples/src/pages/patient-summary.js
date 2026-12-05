// The patient summary (spec/healthcare-ui items 9 and 21, P27-T9; P53-T1; P59-T1), as an Alpine component on the shared modules.
// The three sections the IPS requires, each saying why when it has nothing to show; the banner is the summary's own, and everything
// on the page is one patient's. A switch replaces the patient and drops a results request still running, so a late answer is never
// shown under another patient. An unknown key, or an old ?nhs= address, opens no one. e2e/patient-summary.spec.ts checks it.
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "../../../shared/demo-patients.ts";
import { ageParts, formatPartialDate, formatQuantity } from "../../../shared/clinical-format.ts";

const LOCALE = "en-GB";
const TODAY = "2026-11-25";
const ALLERGY_WORDS = {
    "none-known": "No known allergies",
    "not-recorded": "Allergies not recorded",
    unavailable: "Allergy record unavailable. This does not mean there are none.",
};

function fromAddress() {
    const params = new URLSearchParams(window.location.search);
    const key = params.get("patient");
    // An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
    if (params.has("nhs") || (key !== null && demoPatient(key) === undefined)) return null;
    return demoPatient(key) ?? DEMO_PATIENTS[0];
}

export default (Alpine) =>
    Alpine.data("lilyPatientSummary", () => ({
        patients: DEMO_PATIENTS,
        sections: [
            ["allergies", "Allergies and intolerances"],
            ["medications", "Medication summary"],
            ["problems", "Problems"],
            ["results", "Results"],
        ],
        patient: fromAddress(),
        switched: "",
        showCodes: false,
        resultsLoaded: false,
        resultsStatus: "",
        // The one results request still running, if any; a switch cancels it (tasks.md P65-T10).
        request: undefined,
        ready: false,
        init() {
            this.ready = true;
        },
        nameOf: (p) => demoPatientName(p),
        longDate: (iso) => formatPartialDate(iso, LOCALE),
        age: (born) =>
            ageParts(born, TODAY)
                .map((part) => `${part.value} ${part.unit}`)
                .join(" "),
        quantity: (mg) => formatQuantity(mg, "mg", LOCALE),
        status(key) {
            return {
                allergies: this.patient.allergies.status,
                medications: "known",
                problems: "not-recorded",
                results: this.resultsLoaded ? "known" : "unavailable",
            }[key];
        },
        allergyLabel() {
            const s = this.patient.allergies.status;
            return s === "known" ? "Known allergies" : ALLERGY_WORDS[s];
        },
        switchTo(key) {
            const next = demoPatient(key);
            clearTimeout(this.request); // a request still running belongs to the patient before
            this.patient = next;
            this.resultsLoaded = false;
            this.resultsStatus = "";
            // The address follows the switch, so a reload or a shared link opens the patient on screen.
            const url = new URL(window.location.href);
            url.searchParams.set("patient", next.key);
            window.history.replaceState(null, "", url);
            this.switched = `Now showing ${demoPatientName(next)}, born ${formatPartialDate(next.born, LOCALE)}`;
        },
        retry() {
            // One request at a time: a second press asks again instead of adding an answer.
            clearTimeout(this.request);
            this.resultsStatus = `Loading results for ${demoPatientName(this.patient)}`;
            this.request = setTimeout(() => {
                this.resultsLoaded = true;
                this.resultsStatus = "Results loaded";
            }, 600);
        },
    }));
