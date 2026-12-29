// Every pack file, loaded as a module so the coverage run counts each one. label-pack-forms.test.ts reads them with
// node:fs, because its copy in svelte-locale-translations type-checks without Vite's types.
import { describe, expect, it } from "vitest";

const packs = import.meta.glob("./label-packs/*.json", { eager: true, import: "default" });

describe("label pack files", () => {
    it("are the 64 packs", () => {
        expect(Object.keys(packs)).toHaveLength(64);
    });
});
