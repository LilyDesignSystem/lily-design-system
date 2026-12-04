import { describe, expect, test } from "vitest";
import { DEMO_PATIENTS, demoPatient, demoPatientName, searchKey } from "./demo-patients";

describe("demo patients (P53-T1, P59)", () => {
    test("a key names one patient, and an unknown or missing key names no one", () => {
        expect(demoPatient("r7k2")?.given).toBe("Alexandra");
        expect(demoPatient("nobody")).toBeUndefined();
        expect(demoPatient(null)).toBeUndefined();
    });

    test("the name as a record shows it, in the record's own spelling", () => {
        expect(demoPatientName(demoPatient("w3n8")!)).toBe("ap Gruffydd, Siân");
    });

    test("searchKey folds case, Unicode form and spaces, the same for a query and a stored name", () => {
        expect(searchKey("  AP   Gruffydd ")).toBe("ap gruffydd");
        expect(searchKey("Sia\u0302n")).toBe(searchKey("Siân"));
    });

    test("every empty allergy list says why, and every listed one has an entry", () => {
        for (const p of DEMO_PATIENTS)
            expect(p.allergies.status === "known").toBe(p.allergies.entries.length > 0);
    });
});

describe("each record carries its own clinical facts (P65-T2)", () => {
    const allergy = (key: string) => demoPatient(key)!.allergies.entries[0]!;

    test("two records differ in verification, and one has no severity or date", () => {
        expect(allergy("r7k2").verification?.value).toBe("confirmed");
        expect(allergy("t8w3").verification?.value).toBe("unconfirmed");
        expect(allergy("c9d4").severity).toBeUndefined();
        expect(allergy("c9d4").updated).toBeUndefined();
    });

    test("a medicine has the form and route its record gives, or none", () => {
        expect(demoPatient("c9d4")!.medicines[0].route).toBeUndefined();
        expect(demoPatient("c9d4")!.medicines[0].form).toBe("inhaler");
        expect(demoPatient("t8w3")!.medicines[0].form).toBe("capsule");
    });
});
