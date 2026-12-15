// @vitest-environment node
// P86-T1: ids must not depend on how many requests the server has rendered. A module-level counter gave a second request
// ids the browser, starting again at 1, never produced, so id, aria-controls and aria-activedescendant failed to hydrate.
import { expect, test } from "vitest";
import { render as renderOnServer } from "svelte/server";
import GanttChart from "./GanttChart.svelte";

const ids = (html: string) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const render = () =>
    renderOnServer(GanttChart, {
        props: {
            label: "Plan",
            messages: { dependencySummary: (names: string[]) => `After ${names.join(", ")}` },
            range: { start: "2026-10-01", end: "2026-10-03" },
            tasks: [
                { id: "a", name: "Design", start: "2026-10-01", end: "2026-10-02" },
                {
                    id: "b",
                    name: "Build",
                    start: "2026-10-02",
                    end: "2026-10-03",
                    dependsOn: ["a"],
                },
            ],
        },
    } as never).body;

test("the server renders the same ids for every request, and every reference points at one of them", () => {
    const first = render();
    const second = render();
    expect(ids(first).length).toBeGreaterThan(0);
    expect(ids(second)).toEqual(ids(first));
    const refs = [
        ...first.matchAll(/\saria-(?:controls|labelledby|describedby|activedescendant)="([^"]+)"/g),
    ].flatMap((m) => m[1].split(" "));
    for (const ref of refs) expect(ids(first)).toContain(ref);
});
