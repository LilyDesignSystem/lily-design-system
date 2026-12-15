// @vitest-environment node
// P86-T1: ids must not depend on how many requests the server has rendered. A module-level counter gave a second request
// ids the browser, starting again at 1, never produced, so id, aria-controls and aria-activedescendant failed to hydrate.
import { expect, test } from "vitest";
import { render as renderOnServer } from "svelte/server";
import KanbanBoard from "./KanbanBoard.svelte";

const ids = (html: string) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const render = () =>
    renderOnServer(KanbanBoard, {
        props: {
            label: "Board",
            messages: { search: "Search cards" },
            columns: [{ id: "todo", title: "To do" }],
            cards: [{ id: "c1", columnId: "todo", title: "Card" }],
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
