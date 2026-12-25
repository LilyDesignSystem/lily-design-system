import { expect, test } from "vitest";
import { zonedMinutes } from "./cell-types";

test.each(["0000-01-01", "0000-02-29", "0001-01-01", "0099-12-31", "0100-01-01", "9999-12-31"])(
    "keeps the reference year for named and fixed zones on %s",
    (date) => {
        const midnight = Date.parse(date + "T00:00:00Z") / 60000;
        expect(zonedMinutes({ time: "00:00", timeZone: "+00:00" }, date)).toBe(midnight);
        expect(zonedMinutes({ time: "00:00", timeZone: "UTC" }, date)).toBe(midnight);
        expect(zonedMinutes({ time: "00:00", timeZone: "Etc/GMT-3" }, date)).toBe(midnight - 180);
        expect(zonedMinutes({ time: "23:59:30", timeZone: "-03:00" }, date)).toBe(
            midnight + 1619.5,
        );
    },
);

test("a UTC instant keeps its order through the year 0099 rollover", () => {
    const last = zonedMinutes({ time: "23:59", timeZone: "UTC" }, "0099-12-31")!;
    const next = zonedMinutes({ time: "00:00", timeZone: "UTC" }, "0100-01-01")!;
    expect(next - last).toBe(1);
    expect(zonedMinutes({ time: "02:59", timeZone: "Etc/GMT-3" }, "0100-01-01")).toBe(last);
});
