// The form components' words from a pack (the Roadmaps tracker, "helpers keyed by component props", 2026-12-16).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
    characterCounterMessages,
    comboboxMessages,
    dateFieldMessages,
    errorSummaryMessages,
    timeoutDialogMessages,
    fieldMessages,
    fileUploadMessages,
    paginationMessages,
    passwordToggleMessages,
    recordEditorDialogMessages,
    recordEditorMessages,
    type LabelPack,
} from "./label-pack";
import cy from "./label-packs/cy-001.json";
import en from "./label-packs/en-001.json";
import fr from "./label-packs/fr-001.json";

const dir = join(import.meta.dirname, "label-packs");
const packs = readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(join(dir, file), "utf8")) as LabelPack);

describe("fieldMessages, recordEditorMessages, recordEditorDialogMessages", () => {
    it("read the pack's forms section in each language", () => {
        expect(fieldMessages(cy as LabelPack)).toEqual({
            requiredText: "(gofynnol)",
            optionalText: "(dewisol)",
            errorPrefix: "Gwall:",
        });
        expect(recordEditorMessages(en as LabelPack)).toEqual({
            confirmLabel: "Save",
            cancelLabel: "Cancel",
            errorPrefix: "Error:",
        });
        expect(recordEditorDialogMessages(cy as LabelPack)).toEqual({ closeLabel: "Cau" });
    });

    it("leave out what the pack lacks, never filling it from another language", () => {
        const bare = {
            locale: "xx-001",
            forms: { requiredText: "", save: "Sauv" },
        } as unknown as LabelPack;
        expect(fieldMessages(bare)).toEqual({});
        expect(recordEditorMessages(bare)).toEqual({ confirmLabel: "Sauv" });
        expect(recordEditorDialogMessages(bare)).toEqual({});
        expect(fieldMessages({ locale: "xx-001" } as unknown as LabelPack)).toEqual({});
        expect(recordEditorMessages({ locale: "xx-001" } as unknown as LabelPack)).toEqual({});
    });

    it("every one of the 64 packs has all nine words", () => {
        expect(packs).toHaveLength(64);
        for (const pack of packs) {
            expect(Object.keys(fieldMessages(pack))).toHaveLength(3);
            expect(Object.keys(recordEditorMessages(pack))).toHaveLength(3);
            expect(recordEditorDialogMessages(pack).closeLabel).toBeTruthy();
            expect(characterCounterMessages(pack).format).toBeTypeOf("function");
        }
    });
});

describe("characterCounterMessages", () => {
    it("says what is left, what is over and what is used, with the number in the pack's locale", () => {
        const format = characterCounterMessages(en as LabelPack).format!;
        expect(format({ count: 268, max: 280, remaining: 12, over: false })).toBe(
            "Characters left: 12",
        );
        expect(format({ count: 1283, max: 280, remaining: -1003, over: true })).toBe(
            "Characters over the limit: 1,003",
        );
        expect(format({ count: 1200, over: false })).toBe("Characters: 1,200");
        const french = characterCounterMessages(fr as LabelPack).format!;
        expect(french({ count: 1200, over: false })).toBe("Caractères : 1 200");
    });

    it("is empty when the pack lacks one of the three", () => {
        const pack = {
            locale: "en-001",
            forms: { charactersLeft: "Left: {count}" },
        } as unknown as LabelPack;
        expect(characterCounterMessages(pack)).toEqual({});
    });
});

// The shared vocabulary of P86-T11: date parts, search results, files, the password toggle and pagination.
describe("dateFieldMessages, comboboxMessages, fileUploadMessages, passwordToggleMessages, paginationMessages", () => {
    it("read each language's words, with numbers in the pack's locale", () => {
        expect(dateFieldMessages(cy as LabelPack)).toEqual({
            dayLabel: "Diwrnod",
            monthLabel: "Mis",
            yearLabel: "Blwyddyn",
        });
        const english = comboboxMessages(en as LabelPack);
        expect(english.noResultsLabel).toBe("No results");
        expect(english.resultsLabel!(1)).toBe("Results: 1");
        expect(english.resultsLabel!(1200)).toBe("Results: 1,200");
        expect(fileUploadMessages(cy as LabelPack).selectedLabel!(2)).toBe(
            "Ffeiliau a ddewiswyd: 2",
        );
        expect(passwordToggleMessages(en as LabelPack)).toEqual({ toggleLabel: "Show password" });
        expect(paginationMessages(en as LabelPack)).toEqual({
            label: "Pages",
            previous: "Previous",
            next: "Next",
        });
    });

    it("leave out what the pack lacks", () => {
        const bare = {
            locale: "xx-001",
            forms: { day: "Dag", year: "", noResults: "Nix" },
            "data-grid": { nextPage: "Volgende" },
        } as unknown as LabelPack;
        expect(dateFieldMessages(bare)).toEqual({ dayLabel: "Dag" });
        expect(comboboxMessages(bare)).toEqual({ noResultsLabel: "Nix" });
        expect(dateFieldMessages({ ...bare, forms: { month: "Maand" } } as LabelPack)).toEqual({
            monthLabel: "Maand",
        });
        expect(
            comboboxMessages({ ...bare, forms: { results: "Hits: {count}" } } as LabelPack),
        ).toEqual({
            resultsLabel: expect.any(Function),
        });
        expect(fileUploadMessages(bare)).toEqual({});
        expect(passwordToggleMessages(bare)).toEqual({});
        expect(paginationMessages(bare)).toEqual({ next: "Volgende" });
        expect(paginationMessages({ locale: "xx-001" } as unknown as LabelPack)).toEqual({});
    });

    it("every one of the 64 packs has them all, and a count is shown in full", () => {
        for (const pack of packs) {
            expect(Object.keys(dateFieldMessages(pack)), pack.locale).toHaveLength(3);
            expect(Object.keys(paginationMessages(pack)), pack.locale).toHaveLength(3);
            expect(passwordToggleMessages(pack).toggleLabel, pack.locale).toBeTruthy();
            const { resultsLabel, noResultsLabel } = comboboxMessages(pack);
            expect(noResultsLabel, pack.locale).toBeTruthy();
            const seven = new Intl.NumberFormat(pack.locale).format(7);
            expect(resultsLabel!(7), pack.locale).toContain(seven);
            expect(fileUploadMessages(pack).selectedLabel!(7), pack.locale).toContain(seven);
        }
    });
});

describe("errorSummaryMessages", () => {
    it("reads the English error summary heading and omits missing or blank values", () => {
        expect(errorSummaryMessages(en as LabelPack)).toEqual({ title: "There is a problem" });
        expect(
            errorSummaryMessages({
                locale: "xx-001",
                forms: { errorSummaryTitle: "" },
            } as unknown as LabelPack),
        ).toEqual({});
        expect(errorSummaryMessages({ locale: "xx-001" } as unknown as LabelPack)).toEqual({});
    });
});

describe("timeoutDialogMessages", () => {
    it("gives the four words, and leaves out what a pack lacks", () => {
        expect(timeoutDialogMessages(en as LabelPack)).toEqual({
            label: "You are about to be signed out",
            message: "You have not done anything for a while.",
            staySignedInLabel: "Stay signed in",
            signOutLabel: "Sign out",
        });
        expect(Object.keys(timeoutDialogMessages(cy as LabelPack))).toHaveLength(4);
        expect(timeoutDialogMessages({ locale: "xx-001" } as unknown as LabelPack)).toEqual({});
    });
});
