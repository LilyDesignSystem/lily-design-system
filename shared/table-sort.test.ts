import { describe, expect, it } from "vitest";
import { nextSortDirection } from "./table-sort";

describe("nextSortDirection", () => {
    it("goes ascending, descending, off, and round again", () => {
        expect(nextSortDirection(undefined)).toBe("ascending");
        expect(nextSortDirection("none")).toBe("ascending");
        expect(nextSortDirection("ascending")).toBe("descending");
        expect(nextSortDirection("descending")).toBe("none");
    });
});
