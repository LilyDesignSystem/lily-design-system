// A fieldworker's queue and a district population report (tasks.md P54-T5), as an Alpine component. The queue shows each
// interview's state in words with its time. The report counts only what the office has received, through shared/coverage.ts (the
// same publish step as /immunization-coverage/), so unavailable stays apart from zero and a revised denominator shows its date.
// Every figure is invented. e2e/fieldwork.spec.ts checks it.
import { publish } from "../../../shared/coverage.ts";

const PCT = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 0 });
const DAY = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});
const AT = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
});
const QUEUE = [
    ...Array.from({ length: 10 }, (_, i) => ({
        id: `H-${101 + i}`,
        household: `Household ${101 + i} (invented)`,
        state: "finalized",
        at: `2026-12-01T${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "05"}:00Z`,
    })),
    {
        id: "H-111",
        household: "Household 111 (invented)",
        state: "draft",
        at: "2026-12-01T14:20:00Z",
    },
    {
        id: "H-087",
        household: "Household 87 (invented)",
        state: "returned",
        at: "2026-11-30T16:45:00Z",
        note: "Age of the youngest child is missing",
    },
    {
        id: "H-086",
        household: "Household 86 (invented)",
        state: "received",
        at: "2026-11-28T17:05:00Z",
    },
];

export default (Alpine) =>
    Alpine.data("lilyFieldwork", () => ({
        queue: QUEUE,
        lastSync: "2026-11-28T17:05:00Z",
        stateWords: {
            draft: "Draft, not finished",
            finalized: "Finalized on this device, not yet received",
            received: "Received by the district office",
            returned: "Returned for correction",
        },
        revised: false,
        ready: false,
        init() {
            this.ready = true;
        },
        at: (iso) => AT.format(new Date(iso)),
        day: (iso) => DAY.format(new Date(iso)),
        // The office's figures: households with a bed net, of all households. North's census revision is applied on request.
        cells() {
            return [
                {
                    district: "North",
                    received: true,
                    numerator: 80,
                    denominator: this.revised
                        ? { value: 125, estimated: false, revised: "2026-11-20" }
                        : { value: 100, estimated: false },
                },
                {
                    district: "East",
                    received: true,
                    numerator: 0,
                    denominator: { value: 60, estimated: false },
                },
                { district: "South", received: false },
            ].map(publish);
        },
        words(c) {
            return {
                coverage: () => PCT.format(c.percent),
                missing: () => "Unavailable: no report received",
                "zero-denominator": () => "Not calculated: no households",
                suppressed: () => "Suppressed",
            }[c.kind]();
        },
    }));
