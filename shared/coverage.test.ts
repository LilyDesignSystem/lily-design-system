import { describe, it, expect } from "vitest";
import { publish, total, toCsv, RAW_REPORTS } from "./coverage";

const cells = RAW_REPORTS.map(publish);
const by = (d: string) => cells.find((c) => c.district === d)!;

describe("coverage (P53-T4)", () => {
    it("80 of 100 is 80%, and 80 of an estimated 125 is 64% with its source", () => {
        expect(by("North")).toMatchObject({ kind: "coverage", percent: 0.8 });
        const east = by("East");
        expect(east).toMatchObject({ kind: "coverage", percent: 0.64 });
        expect(
            east.kind === "coverage" && east.denominator.estimated && east.denominator.source,
        ).toBe("census projection for 2026");
    });

    it("zero reported, a missing report, a zero denominator and a suppressed cell are four different kinds", () => {
        expect(by("South")).toMatchObject({ kind: "coverage", numerator: 0, percent: 0 });
        expect(by("West").kind).toBe("missing");
        expect(by("Lakes").kind).toBe("zero-denominator");
        expect(by("Hills")).toEqual({ district: "Hills", kind: "suppressed" });
    });

    it("the total counts only published figures and names what it leaves out", () => {
        expect(total(cells)).toEqual({
            numerator: 160,
            denominator: 315,
            percent: 160 / 315,
            estimated: true,
            excluded: ["West", "Lakes", "Hills"],
        });
    });

    it("the export has no numbers for the suppressed district", () => {
        const hills = toCsv(cells)
            .split("\n")
            .find((l) => l.startsWith("Hills"));
        expect(hills).toBe("Hills,suppressed,,,,");
        expect(toCsv(cells)).toContain("East,reported,80,125,census projection for 2026,64%");
    });

    it("a total with nothing to count has no percent", () => {
        expect(total([{ district: "West", kind: "missing" }]).percent).toBeUndefined();
    });

    it("a value with a comma or a quote is quoted in the export", () => {
        const csv = toCsv([
            {
                district: 'North "upper", East',
                kind: "coverage",
                numerator: 1,
                denominator: { value: 2, estimated: true, source: "a, b" },
                percent: 0.5,
            },
        ]);
        expect(csv).toContain('"North ""upper"", East",reported,1,2,"a, b",50%');
    });
});
