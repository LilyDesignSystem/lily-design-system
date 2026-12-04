// The synthetic patients of the find-a-patient and patient-summary examples: one list, so a search result opens the person it
// names (tasks.md P53-T1). Every name, date and number is invented; the NHS numbers pass the Modulus 11 check and belong to no
// one. Two pairs are alike on purpose (two Mary Joneses born the same day; Alexandra and Alexander EXAMPLE): only the date of
// birth and the number tell them apart.
//
// A page links to a patient by `key`, an opaque demo record key, never by a health identifier, so no NHS number reaches the
// address bar, the browser history or a server log. A real service resolves its own record key, and authorizes every lookup.

// A clinical fact is on the record or it is not: a page shows only what is here, and never fills a gap (P65-T2).
export type DemoCoded<Value extends string> = { value: Value; label: string };
export type DemoAllergy = {
    substance: string;
    reaction: string;
    code: string;
    severity?: DemoCoded<"mild" | "moderate" | "severe">;
    criticality?: DemoCoded<"low" | "high">;
    verification?: DemoCoded<"confirmed" | "unconfirmed">;
    updated?: { date: string; label: string };
};
// An empty allergy list says nothing by itself, so each record says why it is empty (tasks.md P59-T1): "none-known" is a
// clinician's confirmation that there are none, "not-recorded" means nobody has asked, and "unavailable" means the record could
// not be read. Only the first may be shown as "No known allergies".
export type DemoAllergies =
    | { status: "known"; entries: [DemoAllergy, ...DemoAllergy[]] }
    | { status: "none-known" | "not-recorded" | "unavailable"; entries: [] };
export type DemoMedicine = {
    segments: { text: string; tallMan?: boolean }[];
    strength: number;
    frequency: string;
    code: string;
    form?: string;
    route?: string;
};
export type DemoPatient = {
    key: string;
    family: string;
    given: string;
    born: string;
    number: string;
    allergies: DemoAllergies;
    medicines: DemoMedicine[];
    result: string;
};

export const DEMO_PATIENTS: DemoPatient[] = [
    {
        key: "r7k2",
        family: "EXAMPLE",
        given: "Alexandra",
        born: "1949-02-03",
        number: "943 476 5919",
        allergies: {
            status: "known",
            entries: [
                {
                    substance: "Penicillin",
                    reaction: "Anaphylaxis",
                    code: "SNOMED CT 373270004",
                    severity: { value: "severe", label: "Severe" },
                    criticality: { value: "high", label: "High risk" },
                    verification: { value: "confirmed", label: "Confirmed" },
                    updated: { date: "2026-11-03", label: "Updated 3 Nov 2026" },
                },
            ],
        },
        medicines: [
            {
                segments: [{ text: "metformin" }],
                strength: 500,
                frequency: "twice daily",
                code: "ATC A10BA02",
                form: "tablet",
                route: "oral",
            },
            {
                segments: [{ text: "hydr" }, { text: "ALAZINE", tallMan: true }],
                strength: 25,
                frequency: "twice daily",
                code: "ATC C02DB02",
                form: "tablet",
                route: "oral",
            },
            {
                segments: [{ text: "levothyroxine" }],
                strength: 0.05,
                frequency: "once daily",
                code: "ATC H03AA01",
                form: "tablet",
                route: "oral",
            },
        ],
        result: "Potassium 4.6 mmol/L, 3 November 2026.",
    },
    {
        key: "q4m9",
        family: "EXAMPLE",
        given: "Alexander",
        born: "1979-02-03",
        number: "943 476 5870",
        allergies: { status: "none-known", entries: [] },
        medicines: [
            {
                segments: [{ text: "amlodipine" }],
                strength: 5,
                frequency: "once daily",
                code: "ATC C08CA01",
                form: "tablet",
                route: "oral",
            },
        ],
        result: "Potassium 3.9 mmol/L, 5 November 2026.",
    },
    {
        key: "t8w3",
        family: "JONES",
        given: "Mary",
        born: "1958-03-04",
        number: "943 476 5994",
        allergies: {
            status: "known",
            entries: [
                {
                    substance: "Latex",
                    reaction: "Rash",
                    code: "SNOMED CT 300916003",
                    severity: { value: "mild", label: "Mild" },
                    criticality: { value: "low", label: "Low risk" },
                    verification: { value: "unconfirmed", label: "Unconfirmed" },
                    updated: { date: "2026-09-18", label: "Updated 18 Sep 2026" },
                },
            ],
        },
        medicines: [
            {
                segments: [{ text: "ramipril" }],
                strength: 5,
                frequency: "once daily",
                code: "ATC C09AA05",
                form: "capsule",
                route: "oral",
            },
        ],
        result: "Sodium 139 mmol/L, 2 November 2026.",
    },
    {
        key: "h2c6",
        family: "JONES",
        given: "Mary",
        born: "1958-03-04",
        number: "943 476 5927",
        allergies: { status: "not-recorded", entries: [] },
        medicines: [
            {
                segments: [{ text: "atorvastatin" }],
                strength: 20,
                frequency: "once daily",
                code: "ATC C10AA05",
                form: "tablet",
                route: "oral",
            },
        ],
        result: "Cholesterol 4.1 mmol/L, 30 October 2026.",
    },
    {
        key: "m5p1",
        family: "JONES",
        given: "Martin",
        born: "1949-11-21",
        number: "943 476 5889",
        allergies: { status: "unavailable", entries: [] },
        medicines: [
            {
                segments: [{ text: "omeprazole" }],
                strength: 20,
                frequency: "once daily",
                code: "ATC A02BC01",
                form: "capsule",
                route: "oral",
            },
        ],
        result: "Haemoglobin 141 g/L, 4 November 2026.",
    },
    {
        key: "c9d4",
        family: "OKAFOR",
        given: "Chidi",
        born: "1990-07-12",
        number: "943 476 5897",
        allergies: {
            status: "known",
            entries: [
                {
                    substance: "Peanut",
                    reaction: "Hives",
                    code: "SNOMED CT 91935009",
                    verification: { value: "confirmed", label: "Confirmed" },
                },
            ],
        },
        medicines: [
            {
                segments: [{ text: "salbutamol" }],
                strength: 0.1,
                frequency: "when needed",
                code: "ATC R03AC02",
                form: "inhaler",
            },
        ],
        result: "Peak flow 480 L/min, 1 November 2026.",
    },
    {
        // A Welsh name, spelt as the person spells it (P59-T3): an accented given name and a lower-case patronymic particle.
        // Search folds case and Unicode form on both sides; every page shows this spelling, never an upper-cased or
        // unaccented copy.
        key: "w3n8",
        family: "ap Gruffydd",
        given: "Siân",
        born: "1984-06-15",
        number: "943 476 5935",
        allergies: { status: "none-known", entries: [] },
        medicines: [
            {
                segments: [{ text: "sertraline" }],
                strength: 50,
                frequency: "once daily",
                code: "ATC N06AB06",
                form: "tablet",
                route: "oral",
            },
        ],
        result: "Haemoglobin 128 g/L, 28 October 2026.",
    },
];

/** The patient a key names, or undefined: an unknown key never falls back to someone else. */
export const demoPatient = (key: string | null): DemoPatient | undefined =>
    DEMO_PATIENTS.find((p) => p.key === key);

/** The name as a record shows it: `FAMILY, Given`, in the record's own spelling. */
export const demoPatientName = (p: DemoPatient): string => `${p.family}, ${p.given}`;

/**
 * A name as search compares it: one Unicode form (NFC, so "â" typed as one character or as "a" and a combining circumflex is the
 * same), lower case, and single spaces. Used for the query and the stored name alike; never shown.
 */
export const searchKey = (name: string): string =>
    name.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " ");
