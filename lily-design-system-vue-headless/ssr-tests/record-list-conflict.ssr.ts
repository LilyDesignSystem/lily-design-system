import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { describe, expect, test } from "vitest";
import AllergyRecordList from "../components/AllergyRecordList.vue";
import DeviceRecordList from "../components/DeviceRecordList.vue";
import ImmunizationRecordList from "../components/ImmunizationRecordList.vue";
import InternationalPatientSummarySection from "../components/InternationalPatientSummarySection.vue";
import MedicationRecordList from "../components/MedicationRecordList.vue";
import ProblemRecordList from "../components/ProblemRecordList.vue";
import ProcedureRecordList from "../components/ProcedureRecordList.vue";
import RecordList from "../components/RecordList.vue";

const render = (component: unknown, props: object) =>
    renderToString(createSSRApp({ render: () => h(component as Component, props) }));

// The conflict before the script runs (HC-C17, tasks.md P86-T8): a list that says none are known and holds an entry must not say
// "none known" in server HTML, a printed summary or a page whose script failed. With entryCount the server knows.
const LISTS = [
    ["AllergyRecordList", AllergyRecordList, "allergy-record-list"],
    ["MedicationRecordList", MedicationRecordList, "medication-record-list"],
    ["ProblemRecordList", ProblemRecordList, "problem-record-list"],
    ["ImmunizationRecordList", ImmunizationRecordList, "immunization-record-list"],
    ["ProcedureRecordList", ProcedureRecordList, "procedure-record-list"],
    ["DeviceRecordList", DeviceRecordList, "device-record-list"],
    ["RecordList", RecordList, "record-list"],
] as const;

describe.each(LISTS)("%s server render", (_name, List, base) => {
    const given = {
        status: "none-known",
        statusLabel: "None known",
        conflictLabel: "Check: none known, but one is listed",
    } as const;

    test("HC-C17: the server suppresses copies of the contradicted status in both labels", async () => {
        const inputs = { ...given, entryCount: 1, label: " None\u3000known " };
        const named = await render(List, { ...inputs, conflictLabel: "確認" });
        expect(named).toContain('aria-label="確認"');
        expect(named).not.toContain("None");
        const unnamed = await render(List, { ...inputs, conflictLabel: "None  known" });
        expect(unnamed).toContain('data-status="conflict"');
        expect(unnamed).not.toContain("aria-label=");
        expect(unnamed).not.toContain("None");
        expect(unnamed).not.toContain(base + "-status");
    });

    test("HC-C17: with an entry counted, it shows the conflict, not 'none known'", async () => {
        const html = await render(List, { ...given, entryCount: 1 });
        expect(html).toContain('data-status="conflict"');
        expect(html).toContain("Check: none known, but one is listed");
        expect(html).toContain(`${base}-status`);
        expect(html).not.toContain("None known");
        expect(html).not.toMatch(/entry-?count/i);
    });

    test("with none counted, or no count, it says the status as given", async () => {
        for (const props of [{ ...given, entryCount: 0 }, given]) {
            const html = await render(List, props);
            expect(html).toContain('data-status="none-known"');
            expect(html).toContain("None known");
        }
    });
});

describe("InternationalPatientSummarySection server render", () => {
    const line = "international-patient-summary-section-status";
    const section = (props: object) =>
        render(InternationalPatientSummarySection, {
            section: "problems",
            heading: "Problems",
            statusLabel: "None known",
            ...props,
        });

    test("the section and its accessible heading use the same server id", async () => {
        for (const id of [undefined, "custom"]) {
            const html = await section({ idPrefix: "second", id });
            const target = id ?? "second-problems";
            expect(html).toContain('id="' + target + '"');
            expect(html).toContain('aria-labelledby="' + target + '-heading"');
            expect(html).toContain('id="' + target + '-heading"');
        }
    });

    test("HC-C17: with an entry counted, it does not say none are known", async () => {
        const html = await section({ status: "none-known", entryCount: 1 });
        expect(html).toContain("Problems");
        expect(html).not.toContain(line);
        expect(html).not.toContain("None known");
        expect(html).not.toMatch(/entry-?count/i);
    });

    test("otherwise it says the status as given", async () => {
        expect(await section({ status: "none-known", entryCount: 0 })).toContain(line);
        expect(await section({ status: "none-known" })).toContain(line);
        expect(await section({ status: "unavailable", entryCount: 1 })).toContain(line);
    });
});
