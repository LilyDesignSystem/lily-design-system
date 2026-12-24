import { describe, expect, it } from "vitest";
import { applyCriticalPath, criticalPath, type CriticalPathTask } from "./critical-path";

const t = (
    id: string,
    start: string,
    end: string,
    extra: Partial<CriticalPathTask> = {},
): CriticalPathTask => ({ id, start, end, ...extra });
const get = (tasks: CriticalPathTask[], id: string) => criticalPath(tasks).tasks.get(id)!;

describe("critical-path", () => {
    it("a chain of finish-to-start tasks is all critical; a shorter parallel branch has slack", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-03"),
            t("b", "2026-01-04", "2026-01-08", { dependsOn: ["a"] }),
            t("c", "2026-01-04", "2026-01-05", { dependsOn: ["a"] }),
            t("d", "2026-01-09", "2026-01-10", { dependsOn: ["b", "c"] }),
        ];
        const r = criticalPath(tasks);
        expect(["a", "b", "d"].every((id) => r.tasks.get(id)!.critical)).toBe(true);
        expect(r.tasks.get("c")).toEqual({ critical: false, slack: 3 });
        expect(r.finish).toBe("2026-01-10");
    });

    it("a dependency pushes a task later than its planned start", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-05"),
            t("b", "2026-01-02", "2026-01-03", { dependsOn: ["a"] }),
        ];
        expect(criticalPath(tasks).finish).toBe("2026-01-07");
        expect(get(tasks, "b")).toEqual({ critical: true, slack: 0 });
    });

    it("finish-to-start lag and lead", () => {
        const base = [t("a", "2026-01-01", "2026-01-02")];
        expect(
            criticalPath([
                ...base,
                t("b", "2026-01-03", "2026-01-03", { dependsOn: [{ id: "a", lag: 2 }] }),
            ]).finish,
        ).toBe("2026-01-05");
        expect(
            criticalPath([
                ...base,
                t("b", "2026-01-01", "2026-01-04", { dependsOn: [{ id: "a", lag: -2 }] }),
            ]).finish,
        ).toBe("2026-01-04");
    });

    it("start-to-start: the successor starts lag days after the predecessor starts", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-10"),
            t("b", "2026-01-01", "2026-01-02", { dependsOn: [{ id: "a", type: "s2s", lag: 3 }] }),
        ];
        const r = criticalPath(tasks);
        expect(r.tasks.get("a")).toEqual({ critical: true, slack: 0 });
        expect(r.tasks.get("b")).toEqual({ critical: false, slack: 5 });
    });

    it("end-to-end: the successor ends lag days after the predecessor ends", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-10"),
            t("b", "2026-01-01", "2026-01-03", { dependsOn: [{ id: "a", type: "e2e", lag: 2 }] }),
        ];
        const r = criticalPath(tasks);
        expect(r.finish).toBe("2026-01-12");
        expect(r.tasks.get("a")!.critical).toBe(true);
        expect(r.tasks.get("b")!.critical).toBe(true);
    });

    it("start-to-end: the successor ends lag days after the predecessor starts", () => {
        const tasks = [
            t("a", "2026-01-05", "2026-01-06"),
            t("b", "2026-01-01", "2026-01-03", { dependsOn: [{ id: "a", type: "s2e", lag: 4 }] }),
        ];
        const r = criticalPath(tasks);
        // b must end on 2026-01-09, so it starts 2026-01-07.
        expect(r.finish).toBe("2026-01-09");
        expect(r.tasks.get("b")).toEqual({ critical: true, slack: 0 });
    });

    it("mixed kinds with lags: slack is measured against the project finish", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-04"),
            t("b", "2026-01-01", "2026-01-02", { dependsOn: [{ id: "a", type: "s2s", lag: 1 }] }),
            t("c", "2026-01-01", "2026-01-03", {
                dependsOn: [
                    { id: "a", type: "e2s", lag: 1 },
                    { id: "b", type: "e2e", lag: 5 },
                ],
            }),
        ];
        const r = criticalPath(tasks);
        // c: e2s -> starts >= 01-06; e2e with b (ends 01-03) -> ends >= 01-08 -> starts >= 01-06. Finish 01-08.
        expect(r.finish).toBe("2026-01-08");
        expect(r.tasks.get("c")!.critical).toBe(true);
        expect(r.tasks.get("a")!.critical).toBe(true);
        // b can slide until c's e2e bound: slack against c's end (b.EF <= 08-5 = 01-03) is 0, so b is critical too.
        expect(r.tasks.get("b")!.slack).toBe(0);
    });

    it("refuses a lag that is not a whole number, in either unit (P99-T10)", () => {
        const working = { lagUnit: "working-days" as const, weekends: [0, 6] };
        for (const lag of ["2" as unknown as number, NaN, Infinity, -Infinity, 1.5]) {
            const tasks = [
                t("a", "2026-01-05", "2026-01-09"),
                t("b", "2026-01-05", "2026-01-05", { dependsOn: [{ id: "a", lag }] }),
            ];
            for (const options of [undefined, working]) {
                expect(() => criticalPath(tasks, options)).toThrow(RangeError);
                expect(() => criticalPath(tasks, options)).toThrow(/"b" on "a"/);
            }
        }
    });

    describe("lag in working days", () => {
        // 2026-01-05 is a Monday; 01-09 a Friday; 01-10 and 01-11 the weekend.
        const wd = { lagUnit: "working-days" as const, weekends: [0, 6] };
        const chain = (lag: number) => [
            t("a", "2026-01-05", "2026-01-09"),
            t("b", "2026-01-05", "2026-01-05", { dependsOn: [{ id: "a", lag }] }),
        ];

        it("skips the weekend that calendar-day lag lands on", () => {
            expect(criticalPath(chain(1)).finish).toBe("2026-01-11");
            expect(criticalPath(chain(1), wd).finish).toBe("2026-01-12");
            expect(criticalPath(chain(2), wd).finish).toBe("2026-01-13");
        });

        it("requires weekends: omitting it throws, [] is an explicit no-weekend", () => {
            expect(() => criticalPath(chain(1), { lagUnit: "working-days" })).toThrow(RangeError);
            expect(() => criticalPath(chain(1), { lagUnit: "working-days" })).toThrow(/weekends/);
            expect(() =>
                criticalPath(chain(1), { lagUnit: "working-days", weekends: undefined }),
            ).toThrow(RangeError);
            expect(criticalPath(chain(1), { lagUnit: "working-days", weekends: [] }).finish).toBe(
                "2026-01-11",
            );
            // Calendar-day lag needs no weekends.
            expect(() => criticalPath(chain(1), { lagUnit: "days" })).not.toThrow();
        });

        it("refuses a calendar with no working weekday instead of looping for ever", () => {
            const never = { ...wd, weekends: [0, 1, 2, 3, 4, 5, 6] };
            for (const lag of [0, 1, -1]) {
                expect(() => criticalPath(chain(lag), never)).toThrow(RangeError);
                expect(() => criticalPath(chain(lag), never)).toThrow(/every weekday/);
            }
            // Repeats and numbers that are no weekday do not make up a missing day.
            const six = { ...wd, weekends: [0, 0, 1, 2, 3, 4, 5, 7] };
            // Only Saturday is worked: one working day after Saturday 01-10 is Saturday 01-17.
            expect(criticalPath(chain(1), six).finish).toBe("2026-01-17");
            // Closures are dated, so they end: the walk goes past them.
            const closed = { ...wd, unavailable: [{ start: "2026-01-01", end: "2026-12-31" }] };
            expect(criticalPath(chain(1), closed).finish).toBe("2027-01-01");
        });

        it("Friday-Saturday weekends schedule correctly (Sunday is a working day)", () => {
            const fs = { lagUnit: "working-days" as const, weekends: [5, 6] };
            // a ends Fri 01-09 (itself a weekend day, dated as given); lag 1 working day -> Sun 01-11 (01-10 Sat off).
            expect(criticalPath(chain(1), fs).finish).toBe("2026-01-11");
            // Two working days from Fri 01-09: Sun 01-11, Mon 01-12.
            expect(criticalPath(chain(2), fs).finish).toBe("2026-01-12");
            // With Saturday-Sunday it would differ: Mon 01-12, Tue 01-13.
            expect(criticalPath(chain(2), wd).finish).toBe("2026-01-13");
        });

        it("a zero lag is unchanged: the day after", () => {
            expect(criticalPath(chain(0), wd).finish).toBe("2026-01-10");
        });

        it("skips listed closures and honours a custom weekend", () => {
            expect(
                criticalPath(chain(1), { ...wd, unavailable: [{ start: "2026-01-12" }] }).finish,
            ).toBe("2026-01-13");
            expect(criticalPath(chain(1), { ...wd, weekends: [] }).finish).toBe("2026-01-11");
            // Friday and Saturday off: Sunday counts as a working day.
            expect(criticalPath(chain(1), { ...wd, weekends: [5, 6] }).finish).toBe("2026-01-11");
        });

        it("a negative lag (lead) steps back over the weekend", () => {
            const tasks = [
                t("a", "2026-01-05", "2026-01-09"),
                t("b", "2026-01-01", "2026-01-01", {
                    dependsOn: [{ id: "a", type: "s2s", lag: -1 }],
                }),
            ];
            // b starts one working day before Monday 01-05: Friday 01-02 (but never before its own planned start 01-01).
            expect(criticalPath(tasks, wd).tasks.get("b")).toBeDefined();
            expect(criticalPath(tasks, wd).finish).toBe("2026-01-09");
        });

        it("the backward pass agrees: a chain is critical end to end and a short branch has slack in working days", () => {
            const tasks = [
                t("a", "2026-01-05", "2026-01-09"),
                t("b", "2026-01-05", "2026-01-06", { dependsOn: [{ id: "a", lag: 1 }] }),
                t("c", "2026-01-05", "2026-01-05", { dependsOn: [{ id: "a", lag: 1 }] }),
            ];
            const r = criticalPath(tasks, wd);
            expect(r.finish).toBe("2026-01-13");
            expect(r.tasks.get("a")).toEqual({ critical: true, slack: 0 });
            expect(r.tasks.get("b")).toEqual({ critical: true, slack: 0 });
            expect(r.tasks.get("c")).toEqual({ critical: false, slack: 1 });
        });

        it("all four dependency kinds stay consistent forward and backward", () => {
            for (const type of ["e2s", "s2s", "e2e", "s2e"] as const) {
                const tasks = [
                    t("a", "2026-01-05", "2026-01-09"),
                    t("b", "2026-01-05", "2026-01-07", { dependsOn: [{ id: "a", type, lag: 3 }] }),
                ];
                const r = criticalPath(tasks, wd);
                // The last-finishing task is always critical, and a task never has negative slack.
                expect([...r.tasks.values()].every((v) => v.slack >= 0)).toBe(true);
                expect([...r.tasks.values()].some((v) => v.critical)).toBe(true);
            }
        });

        it("applyCriticalPath passes the options through", () => {
            const out = applyCriticalPath(chain(1), wd);
            expect(out.find((x) => x.id === "b")).toMatchObject({ critical: true, slack: 0 });
        });
    });

    it("summary rows are ignored; their children are scheduled", () => {
        const tasks = [
            t("p", "2026-01-01", "2026-01-10"),
            t("a", "2026-01-01", "2026-01-02", { parentId: "p" }),
            t("b", "2026-01-03", "2026-01-04", { parentId: "p", dependsOn: ["a"] }),
        ];
        const r = criticalPath(tasks);
        expect(r.tasks.has("p")).toBe(false);
        expect(r.finish).toBe("2026-01-04");
    });

    it("ignores unscheduled tasks and unknown dependencies", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-02", { dependsOn: ["ghost", "u"] }),
            { id: "u" },
        ];
        const r = criticalPath(tasks);
        expect([...r.tasks.keys()]).toEqual(["a"]);
        expect(r.tasks.get("a")!.critical).toBe(true);
    });

    it("reports a cycle and leaves it out", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-02", { dependsOn: ["b"] }),
            t("b", "2026-01-03", "2026-01-04", { dependsOn: ["a"] }),
            t("c", "2026-01-01", "2026-01-01"),
        ];
        const r = criticalPath(tasks);
        expect(r.cycle.sort()).toEqual(["a", "b"]);
        expect([...r.tasks.keys()]).toEqual(["c"]);
    });

    // tasks.md P65-T8.
    it("a task that depends on itself is a cycle, and so is what follows it", () => {
        const tasks = [
            t("a", "2026-01-01", "2026-01-02", { dependsOn: ["a"] }),
            t("b", "2026-01-03", "2026-01-04", { dependsOn: ["a"] }),
        ];
        const r = criticalPath(tasks);
        expect(r.cycle.sort()).toEqual(["a", "b"]);
        expect(r.tasks.size).toBe(0);
        expect(r.finish).toBeNull();
        const other = criticalPath([...tasks, t("c", "2026-01-05", "2026-01-05")]);
        expect([...other.tasks.keys()]).toEqual(["c"]);
        expect(other.finish).toBe("2026-01-05");
    });

    // tasks.md P65-T9.
    it("an impossible day is not read as another one: the task is left out", () => {
        const r = criticalPath([
            t("a", "2026-02-27", "2026-02-30"),
            t("b", "2026-02-29", "2026-03-02", { dependsOn: ["a"] }),
            t("c", "2028-02-28", "2028-02-29", { dependsOn: ["a"] }),
        ]);
        expect([...r.tasks.keys()]).toEqual(["c"]);
        expect(r.finish).toBe("2028-02-29");
        expect(r.cycle).toEqual([]);
    });

    it("a year below 100 stays that year", () => {
        const r = criticalPath([t("a", "0099-01-01", "0099-01-03")]);
        expect(r.finish).toBe("0099-01-03");
    });

    it("nothing scheduled: no result", () => {
        expect(criticalPath([])).toEqual({ tasks: new Map(), cycle: [], finish: null });
    });

    it("applyCriticalPath fills critical and slack and leaves other fields alone", () => {
        const out = applyCriticalPath([
            { ...t("a", "2026-01-01", "2026-01-02"), label: "A" },
            { id: "u", label: "U" },
        ]);
        expect(out[0]).toMatchObject({ label: "A", critical: true, slack: 0 });
        expect(out[1]).toEqual({ id: "u", label: "U" });
    });

    it("a long closure does not hide a later latest start (tasks.md P72-T4)", () => {
        // B (5 Jan) leads A by one working day; a 20-day closure follows B, then C, the project's end. A's latest start is
        // the first working day after the closure, 26 Jan, which is still one working day after B: 19 days of slack.
        const options = {
            lagUnit: "working-days" as const,
            weekends: [],
            unavailable: [{ start: "2026-01-06", end: "2026-01-25" }],
        };
        const tasks = [
            t("a", "2026-01-07", "2026-01-07"),
            t("b", "2026-01-05", "2026-01-05", { dependsOn: [{ id: "a", type: "s2s", lag: -1 }] }),
            t("c", "2026-01-26", "2026-01-31", { dependsOn: ["b"] }),
        ];
        const r = criticalPath(tasks, options);
        expect(r.tasks.get("a")).toEqual({ critical: false, slack: 19 });
        expect(r.tasks.get("b")).toEqual({ critical: true, slack: 0 });
        expect(r.tasks.get("c")).toEqual({ critical: true, slack: 0 });
        expect(r.finish).toBe("2026-01-31");
    });
});
