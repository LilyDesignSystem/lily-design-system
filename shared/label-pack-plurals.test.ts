import { describe, expect, it } from "vitest";
import { choosePlural, isPluralForms, labelsFor, type LabelPack } from "./label-pack.js";

// Plural forms in a pack (tasks.md P87-T13): the loader chooses the form, so the helper still gets finished text.

const pack = (
    locale: string,
    kanban: Record<string, unknown>,
    grid: Record<string, unknown> = {},
): LabelPack =>
    ({
        locale,
        reviewed: false,
        "kanban-board": kanban,
        "data-grid": grid,
    }) as unknown as LabelPack;

describe("isPluralForms", () => {
    it("is an object of CLDR categories or exact =N keys, with other", () => {
        expect(isPluralForms({ one: "a", other: "b" })).toBe(true);
        expect(isPluralForms({ "=0": "none", other: "b" })).toBe(true);
        expect(
            isPluralForms({ zero: "z", one: "o", two: "t", few: "f", many: "m", other: "x" }),
        ).toBe(true);
    });
    it("is not a string, an array, null, a select, or forms without other", () => {
        expect(isPluralForms("Cards: {count}")).toBe(false);
        expect(isPluralForms(["a"])).toBe(false);
        expect(isPluralForms(null)).toBe(false);
        expect(isPluralForms({ one: "a" })).toBe(false);
        expect(isPluralForms({ ascending: "a", other: "b" })).toBe(false);
        expect(isPluralForms({ "=x": "a", other: "b" })).toBe(false);
    });
});

describe("choosePlural", () => {
    it("prefers an exact =N, then the category, then other", () => {
        const rules = new Intl.PluralRules("en");
        const forms = { "=0": "No cards", one: "{count} card", other: "{count} cards" };
        expect(choosePlural(forms, 0, rules)).toBe("No cards");
        expect(choosePlural(forms, 1, rules)).toBe("{count} card");
        expect(choosePlural(forms, 5, rules)).toBe("{count} cards");
        expect(choosePlural({ other: "x" }, 1, rules)).toBe("x");
    });
});

describe("labelsFor with plural forms", () => {
    it("chooses English one and other by count", () => {
        const m = labelsFor(
            "kanban-board",
            pack("en-001", { cardCount: { one: "{count} card", other: "{count} cards" } }),
        );
        const cardCount = m.cardCount as (n: number) => string;
        expect(cardCount(1)).toBe("1 card");
        expect(cardCount(3)).toBe("3 cards");
    });

    it("uses the pack's locale: Welsh has zero, one, two, few, many and other", () => {
        const forms = {
            zero: "{count} cardiau (z)",
            one: "{count} cerdyn",
            two: "{count} gerdyn",
            few: "{count} cherdyn",
            many: "{count} chardyn",
            other: "{count} cerdyn (o)",
        };
        const cardCount = labelsFor("kanban-board", pack("cy-001", { cardCount: forms }))
            .cardCount as (n: number) => string;
        expect([0, 1, 2, 3, 6, 4].map(cardCount)).toEqual([
            "0 cardiau (z)",
            "1 cerdyn",
            "2 gerdyn",
            "3 cherdyn",
            "6 chardyn",
            "4 cerdyn (o)",
        ]);
    });

    it("is chosen by the count argument when a message has other arguments", () => {
        const moveMany = labelsFor(
            "kanban-board",
            pack("en-001", {
                moveManyAnnouncement: {
                    one: "{count} card moved to {column}",
                    other: "{count} cards moved to {column}",
                },
            }),
        ).moveManyAnnouncement as (n: number, c: string) => string;
        expect(moveMany(1, "Done")).toBe("1 card moved to Done");
        expect(moveMany(4, "Done")).toBe("4 cards moved to Done");
    });

    it("is chosen by the only numeric argument when none is named count", () => {
        const filtered = labelsFor(
            "kanban-board",
            pack("en-001", {
                overLimit: {
                    one: "{count} over a limit of {limit} (one)",
                    other: "{count} over {limit}",
                },
            }),
        ).overLimit as (n: number, l: number) => string;
        // overLimit has count and limit: count wins.
        expect(filtered(1, 5)).toBe("1 over a limit of 5 (one)");
        const search = labelsFor(
            "kanban-board",
            pack("en-001", {
                searchAnnouncement: {
                    one: "{matches} of {total}: one",
                    other: "{matches} of {total}",
                },
            }),
        ).searchAnnouncement as (m: unknown, t: number) => string;
        expect(search("x", 1)).toBe("x of 1: one");
    });

    it("falls back to other when no argument can choose", () => {
        const search = labelsFor(
            "kanban-board",
            pack("en-001", { searchAnnouncement: { one: "one", other: "{matches} of {total}" } }),
        ).searchAnnouncement as (m: number, t: number) => string;
        expect(search(1, 2)).toBe("1 of 2");
    });

    it('leaves a select message ("@") to its select keys, and a plain string as it was', () => {
        const g = labelsFor(
            "data-grid",
            pack(
                "en-001",
                {},
                {
                    sortAnnouncement: { ascending: "{header} up", other: "{header} off" },
                    selectionAnnouncement: "Selected: {count}",
                },
            ),
        );
        expect((g.sortAnnouncement as (h: string, d: string) => string)("Name", "ascending")).toBe(
            "Name up",
        );
        expect((g.selectionAnnouncement as (n: number) => string)(1)).toBe("Selected: 1");
    });
});
