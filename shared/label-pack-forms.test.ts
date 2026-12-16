// The form components' words from a pack (the Roadmaps tracker, "helpers keyed by component props", 2026-12-16).
import { describe, expect, it } from "vitest";
import {
    characterCounterMessages,
    fieldMessages,
    recordEditorDialogMessages,
    recordEditorMessages,
    type LabelPack,
} from "./label-pack";
import cy from "./label-packs/cy-001.json";
import en from "./label-packs/en-001.json";
import fr from "./label-packs/fr-001.json";

const packs = import.meta.glob<LabelPack>("./label-packs/*.json", {
    eager: true,
    import: "default",
});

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
        expect(Object.keys(packs)).toHaveLength(64);
        for (const pack of Object.values(packs)) {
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
