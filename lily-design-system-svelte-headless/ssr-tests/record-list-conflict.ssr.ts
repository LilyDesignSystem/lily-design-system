import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import AllergyRecordList from "../components/AllergyRecordList/AllergyRecordList.svelte";
import DeviceRecordList from "../components/DeviceRecordList/DeviceRecordList.svelte";
import ImmunizationRecordList from "../components/ImmunizationRecordList/ImmunizationRecordList.svelte";
import InternationalPatientSummarySection from "../components/InternationalPatientSummarySection/InternationalPatientSummarySection.svelte";
import MedicationRecordList from "../components/MedicationRecordList/MedicationRecordList.svelte";
import ProblemRecordList from "../components/ProblemRecordList/ProblemRecordList.svelte";
import ProcedureRecordList from "../components/ProcedureRecordList/ProcedureRecordList.svelte";
import RecordList from "../components/RecordList/RecordList.svelte";

// The conflict before hydration (HC-C17, tasks.md P86-T8): a list that says none are known and holds an entry must not say
// "none known" in server HTML, a printed ward summary or a page whose script failed. With entryCount the server knows.
describe.each([
    ["AllergyRecordList", AllergyRecordList, "allergy-record-list"],
    ["MedicationRecordList", MedicationRecordList, "medication-record-list"],
    ["ProblemRecordList", ProblemRecordList, "problem-record-list"],
    ["ImmunizationRecordList", ImmunizationRecordList, "immunization-record-list"],
    ["ProcedureRecordList", ProcedureRecordList, "procedure-record-list"],
    ["DeviceRecordList", DeviceRecordList, "device-record-list"],
    ["RecordList", RecordList, "record-list"],
] as const)("%s server render", (_name, Component, base) => {
    const props = {
        status: "none-known",
        statusLabel: "None known",
        conflictLabel: "Check: none known, but one is listed",
    } as const;

    test("with an entry counted, the server HTML shows the conflict, not 'none known'", () => {
        const { body } = render(Component as typeof AllergyRecordList, {
            props: { ...props, entryCount: 1 },
        });
        expect(body).toContain('data-status="conflict"');
        expect(body).toContain("Check: none known, but one is listed");
        expect(body).not.toContain(">None known<");
        expect(body).toContain(`class="${base}-status"`);
    });

    test("with no entries counted, it says none are known", () => {
        const { body } = render(Component as typeof AllergyRecordList, {
            props: { ...props, entryCount: 0 },
        });
        expect(body).toContain('data-status="none-known"');
        expect(body).toContain(">None known<");
    });

    test("without entryCount the server shows the status as given (the script finds the entries)", () => {
        const { body } = render(Component as typeof AllergyRecordList, { props });
        expect(body).toContain('data-status="none-known"');
    });
});

// The section prints its own status line above the list, so it must step aside before hydration too (HC-C17).
describe("InternationalPatientSummarySection server render", () => {
    const line = "international-patient-summary-section-status";
    const section = (props: object) =>
        render(InternationalPatientSummarySection, {
            props: {
                section: "problems",
                heading: "Problems",
                statusLabel: "None known",
                ...props,
            },
        }).body;

    test("HC-C17: with an entry counted, it does not say none are known", () => {
        const body = section({ status: "none-known", entryCount: 1 });
        expect(body).not.toContain(line);
        expect(body).not.toContain("None known");
    });

    test("with no entries counted, or no count, it says the status as given", () => {
        expect(section({ status: "none-known", entryCount: 0 })).toContain(line);
        expect(section({ status: "none-known" })).toContain(line);
    });

    test("a count does not hide any other status", () => {
        expect(section({ status: "unavailable", entryCount: 1 })).toContain(line);
    });
});
