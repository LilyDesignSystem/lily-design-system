import { expect, test } from "vitest";
import { badgeName } from "./badge-name";

test("a forwarded label takes precedence and preserves localized spacing", () => {
    expect(badgeName("Unread", "  未読  ", "count context")).toEqual({
        name: "  未読  ",
        reference: "count context",
        named: true,
    });
    expect(badgeName("  رسائل  ", "\u00a0\t", "\u3000")).toEqual({
        name: "  رسائل  ",
        reference: undefined,
        named: true,
    });
});

test("a reference alone names a count and invalid names leave its text available", () => {
    expect(badgeName(null, false, "count")).toEqual({
        name: undefined,
        reference: "count",
        named: true,
    });
    for (const invalid of [undefined, null, "", "\u00a0\u3000", false, 0, ["name"], {}]) {
        expect(badgeName(invalid, invalid, invalid)).toEqual({
            name: undefined,
            reference: undefined,
            named: false,
        });
    }
});
