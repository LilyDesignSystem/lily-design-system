import { expect, test } from "vitest";
import { cardIdentity, cardName, reasonChoices } from "./decision-card";

test("fallback keys never collide with explicit identifiers", () => {
    const fallback = cardIdentity(undefined, "A", "warning", "S");
    expect(cardIdentity("　", "A", "warning", "S")).toBe(fallback);
    expect(cardIdentity(fallback, "A", "warning", "S")).not.toBe(fallback);
    expect(cardIdentity("0", "A", "info", "S")).toBe(cardIdentity("0", "B", "warning", "T"));
    expect(cardIdentity("", "B", "warning", "S")).not.toBe(fallback);
});
test("only a nonblank label replaces the summary", () => {
    expect(cardName(null, "要約")).toBe("要約");
    expect(cardName("\t　", "要約")).toBe("要約");
    expect(cardName("  記録 ", "要約")).toBe("  記録 ");
});
test("ignore placeholder, blank and malformed codes without rewriting an offered code", () => {
    const valid = { code: " 0 ", display: "Other" };
    const input = [null, {}, { code: 0 }, { code: "" }, { code: "　" }, valid] as {
        code: string;
    }[];
    expect(reasonChoices(input)).toEqual([valid]);
    expect(input).toHaveLength(6);
});
