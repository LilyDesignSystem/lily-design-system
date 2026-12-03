// SBAR handover rehearsal (spec/healthcare-ui item 9, P27-T9), as an Alpine component. It sends nothing, and says so. The fieldset
// is disabled in the built HTML and enabled when Alpine starts, so the page without its script cannot submit a narrative or put
// one in the URL. A draft belongs to its patient and is never cleared by rehearsing. e2e/handover.spec.ts checks it.

const PARTS = [
    { id: "situation", label: "Situation", description: "What is happening now" },
    { id: "background", label: "Background", description: "What led to it" },
    { id: "assessment", label: "Assessment", description: "What you think the problem is" },
    { id: "recommendation", label: "Recommendation", description: "What you need, and by when" },
];
// Invented people: no record is anywhere in this repository.
const PATIENTS = ["Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)"];

export default (Alpine) =>
    Alpine.data("lilyHandover", () => ({
        parts: PARTS,
        patients: PATIENTS,
        states: [
            {
                state: "Not sent",
                words: "Not sent. Draft kept on this device.",
                draft: "Kept, editable",
            },
            {
                state: "Pending",
                words: "Sending to Ward 4B night team. Not delivered yet.",
                draft: "Kept, locked while sending",
            },
            {
                state: "Delivery confirmed",
                words: "Delivered to Ward 4B night team at 19:42. Not yet read.",
                draft: "Kept as the sent copy",
            },
            {
                state: "Failed",
                words: "Not delivered to Ward 4B night team. Try again, or telephone.",
                draft: "Kept, editable, with a retry",
            },
            {
                state: "Outcome unknown",
                words: "We do not know if Ward 4B night team has this. Telephone to check.",
                draft: "Kept; a retry says it may arrive twice",
            },
            {
                state: "Accepted",
                words: "Accepted by S. Okoro, Ward 4B, at 19:50.",
                draft: "Kept as the sent copy",
            },
        ],
        patient: 0,
        drafts: PATIENTS.map(() => Object.fromEntries(PARTS.map((p) => [p.id, ""]))),
        message: "",
        ready: false,
        init() {
            this.ready = true;
        },
        rehearse() {
            this.message = `Rehearsal only. Nothing was sent, and the text is still here, under ${this.patients[this.patient]}.`;
        },
    }));
