import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import AllergyRecordList from "../components/AllergyRecordList/AllergyRecordList.svelte";
import MedicationRecordList from "../components/MedicationRecordList/MedicationRecordList.svelte";

// The conflict before hydration (HC-C17, tasks.md P86-T8): a list that says none are known and holds an entry must not say
// "none known" in server HTML, a printed ward summary or a page whose script failed. With entryCount the server knows.
describe.each([
    ["AllergyRecordList", AllergyRecordList, "allergy-record-list"],
    ["MedicationRecordList", MedicationRecordList, "medication-record-list"],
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
