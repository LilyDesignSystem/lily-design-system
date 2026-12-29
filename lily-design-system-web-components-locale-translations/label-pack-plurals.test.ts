import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
    choosePlural,
    isPluralForms,
    labelsFor,
    pluralCategoriesOf,
    pluralCategoryIn,
    unknownPlaceholders,
    type LabelPack,
} from "./label-pack.js";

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

    it('the "#" argument chooses where a message has several numbers (the Roadmaps audit, 2026-12-16)', () => {
        const search = labelsFor(
            "kanban-board",
            pack("en-001", {
                searchAnnouncement: {
                    "=0": "No matches",
                    one: "{matches} match of {total}",
                    other: "{matches} matches of {total}",
                },
            }),
        ).searchAnnouncement as (m: number, t: number) => string;
        expect(search(1, 2)).toBe("1 match of 2");
        expect(search(2, 1)).toBe("2 matches of 1");
        expect(search(0, 5)).toBe("No matches");
    });

    it("falls back to other when no argument can choose", () => {
        const search = labelsFor(
            "kanban-board",
            pack("en-001", { searchAnnouncement: { one: "one", other: "{matches} of {total}" } }),
        ).searchAnnouncement as (m: unknown, t: number) => string;
        expect(search("x", 2)).toBe("x of 2");
    });

    it("with no number to choose by, the form is other", () => {
        const g = labelsFor(
            "data-grid",
            pack(
                "en-001",
                {},
                { pageStatus: { one: "one", other: "{page}/{pageCount}/{rowCount}" } },
            ),
        );
        expect((g.pageStatus as (...a: unknown[]) => string)("a", "b", "c")).toBe("a/b/c");
    });

    it("counts are written in the pack's locale; other numbers as they are", () => {
        const g = labelsFor(
            "data-grid",
            pack("de-DE", {}, { pageStatus: "Seite {page} von {pageCount}, {rowCount} Zeilen" }),
        );
        expect((g.pageStatus as (p: number, c: number, r: number) => string)(1, 2, 12345)).toBe(
            "Seite 1 von 2, 12.345 Zeilen",
        );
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

describe("label-pack formatters are shared (the Roadmaps tracker, 2026-12-16)", () => {
    it("repeated plural calls construct no new NumberFormat, in Welsh's six forms and after a change of locale", () => {
        const Real = Intl.NumberFormat;
        let made = 0;
        const counting = function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.NumberFormat>
        ) {
            made++;
            return new Real(...args);
        } as unknown as typeof Intl.NumberFormat;
        Intl.NumberFormat = counting;
        try {
            const forms = {
                "=0": "Dim canlyniadau o {total}",
                zero: "zero {matches} o {total}",
                one: "one {matches} o {total}",
                two: "two {matches} o {total}",
                few: "few {matches} o {total}",
                many: "many {matches} o {total}",
                other: "other {matches} o {total}",
            };
            const search = labelsFor("kanban-board", pack("cy-001", { searchAnnouncement: forms }))
                .searchAnnouncement as (m: number, t: number) => string;
            search(1, 1200);
            made = 0;
            const said = [0, 1, 2, 3, 6, 7, 1, 2, 3, 6, 7].map((n) => search(n, 1200));
            expect(said.slice(0, 6)).toEqual([
                "Dim canlyniadau o 1,200",
                "one 1 o 1,200",
                "two 2 o 1,200",
                "few 3 o 1,200",
                "many 6 o 1,200",
                "other 7 o 1,200",
            ]);
            expect(made).toBe(0);
            // Another locale gets its own formatter once, then shares it too.
            const english = labelsFor("kanban-board", pack("en-001", { searchAnnouncement: forms }))
                .searchAnnouncement as (m: number, t: number) => string;
            english(7, 1200);
            english(1, 1200);
            expect(made).toBeLessThanOrEqual(1);
        } finally {
            Intl.NumberFormat = Real;
        }
    });
});

describe("unknownPlaceholders", () => {
    it("checks every branch against the message's parameters", () => {
        expect(
            unknownPlaceholders(["#matches", "total"], {
                one: "{matches} of {total}",
                few: "{count} of {total}",
                other: "{matches}",
            }),
        ).toEqual(["count"]);
        expect(unknownPlaceholders(["card=card.title", "@direction"], "{card} moved")).toEqual([]);
        expect(unknownPlaceholders(["count"], "{count} {direction}")).toEqual(["direction"]);
    });
});

// The Roadmaps tracker, 2026-12-18: a translation may leave the count out of one form, and the app may write the numbers.
describe("labelsFor: forms without the count, and the app's number formatter", () => {
    const forms = {
        "=0": "No matches in {total} cards",
        one: "{matches} match",
        other: "{matches} of {total} cards",
    };
    const kanban = pack("en-001", { searchAnnouncement: forms });

    it("a form may leave out the count and keep the rest", () => {
        expect(unknownPlaceholders(["#matches", "total"], forms)).toEqual([]);
        const say = labelsFor("kanban-board", kanban).searchAnnouncement as (
            m: number,
            t: number,
        ) => string;
        expect(say(0, 1200)).toBe("No matches in 1,200 cards");
        expect(say(1, 1200)).toBe("1 match");
        expect(say(3, 1200)).toBe("3 of 1,200 cards");
    });

    it("formatNumber writes the counts after the form is chosen from the number", () => {
        const written: number[] = [];
        const say = labelsFor("kanban-board", kanban, {
            formatNumber: (n) => (written.push(n), `[${n}]`),
        }).searchAnnouncement as (m: number, t: number) => string;
        // 1 still chooses "one", though the app writes it as "[1]".
        expect(say(1, 1200)).toBe("[1] match");
        expect(say(3, 1200)).toBe("[3] of [1200] cards");
        // It is given the numbers, never text.
        expect(written.every((n) => typeof n === "number")).toBe(true);
        expect(written).toContain(1200);
    });
});

// The packs' own plural rules, for the loaders with none (Blazor, Kotlin, Swift, the Nunjucks macros).
const dir = join(dirname(fileURLToPath(import.meta.url)), "label-packs");
const shipped = (locale: string) =>
    JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8")) as LabelPack;

describe("pluralCategories", () => {
    const samples = [
        ...Array.from({ length: 1_000 }, (_, n) => n),
        ...[1_000, 1_001, 1_011, 5_002, 99_999, 100_000, 1_000_000, 1_000_001, 3_000_000],
    ];
    for (const locale of readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.slice(0, -5))) {
        // Intl has no plural rules for Scots or Wu Chinese, and knows Bhojpuri as bho.
        const relatives: Record<string, string> = {
            "bh-001": "bho",
            "sco-001": "en",
            "wuu-001": "zh",
        };
        const tag = relatives[locale] ?? locale;
        it(`${locale} agrees with Intl`, () => {
            const rules = new Intl.PluralRules(tag);
            const table = shipped(locale).pluralCategories;
            const cldrMajor = Number((process.versions.cldr ?? "0").split(".")[0]);
            // Cornish differs from 1,000 up, which the table cannot say; CLDR 49 moved Vietnamese 0 and 1 from other to one (Node 26.15.0 ships CLDR 48, 26.15.1 ships CLDR 49).
            const wrong = samples.filter(
                (n) =>
                    !(locale === "kw-001" && n >= 1_000) &&
                    !(locale === "vi-001" && cldrMajor < 49 && (n === 0 || n === 1)) &&
                    pluralCategoryIn(table, n) !== rules.select(n),
            );
            expect(wrong).toEqual([]);
        });
    }

    it("is other for what is not a whole number, and without a table", () => {
        const table = pluralCategoriesOf("en-001");
        expect(pluralCategoryIn(table, 1)).toBe("one");
        expect([1.5, -1, NaN].map((n) => pluralCategoryIn(table, n))).toEqual(
            Array(3).fill("other"),
        );
        expect(pluralCategoryIn(undefined, 1)).toBe("other");
        expect(pluralCategoryIn("51", 1)).toBe("other");
        expect(pluralCategoryIn("9".repeat(201), 1)).toBe("other");
        expect(pluralCategoriesOf("sco-001")).toBeUndefined();
    });

    it("decides where Intl has no rules, rather than the machine's own language", () => {
        // This table puts 0 in "one", which no English machine does.
        const own = {
            ...pack("sco-001", { cardCount: { one: "one", other: "other" } }),
            pluralCategories: "1" + "5".repeat(200),
        };
        const cardCount = labelsFor("kanban-board", own).cardCount as (n: number) => string;
        expect([0, 1].map(cardCount)).toEqual(["one", "other"]);
    });

    it("the shipped English and Welsh packs read right at one, two and more", () => {
        const say = (locale: string) => {
            const kanban = labelsFor("kanban-board", shipped(locale));
            const lane = kanban.laneCount as (lane: { title: string }, n: number) => string;
            return [1, 2, 3, 4].map((n) => lane({ title: "Ann" }, n));
        };
        expect(say("en-001")).toEqual([
            "Ann: 1 card",
            "Ann: 2 cards",
            "Ann: 3 cards",
            "Ann: 4 cards",
        ]);
        expect(say("cy-001")).toEqual([
            "Ann: 1 cerdyn",
            "Ann: 2 gerdyn",
            "Ann: 3 cherdyn",
            "Ann: 4 cerdyn",
        ]);
    });
});
