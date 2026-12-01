import { describe, it, expect } from "vitest";
import { balance, money } from "./ledger";

describe("ledger (P54-T8)", () => {
    it("a EUR 100 pledge with one EUR 25 payment has 25 received and 75 outstanding, in EUR", () => {
        const b = balance({
            donor: "A",
            pledged: { currency: "EUR", minor: 10000 },
            schedule: "four payments",
            payments: [{ on: "2026-10-01", amount: { currency: "EUR", minor: 2500 } }],
        });
        expect(b).toEqual({
            received: { currency: "EUR", minor: 2500 },
            outstanding: { currency: "EUR", minor: 7500 },
        });
        expect(money(b.received, "en-GB")).toBe("€25.00");
        expect(money(b.outstanding, "fr-FR")).toMatch(/^75,00\s€$/);
    });

    it("a payment in another currency is refused, never converted", () => {
        expect(() =>
            balance({
                donor: "B",
                pledged: { currency: "EUR", minor: 10000 },
                schedule: "",
                payments: [{ on: "2026-10-01", amount: { currency: "GBP", minor: 2500 } }],
            }),
        ).toThrow("a GBP payment against a EUR pledge");
    });

    it("an overpayment is reported as overpaid, not hidden as nothing outstanding", () => {
        expect(
            balance({
                donor: "C",
                pledged: { currency: "EUR", minor: 10000 },
                schedule: "",
                payments: [{ on: "2026-10-01", amount: { currency: "EUR", minor: 12000 } }],
            }).overpaid,
        ).toEqual({ currency: "EUR", minor: 2000 });
    });

    it("a zero-decimal currency keeps its own minor unit", () => {
        expect(money({ currency: "JPY", minor: 5000 }, "en-GB")).toBe("JP¥5,000");
    });
});
