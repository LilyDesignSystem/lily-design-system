// @vitest-environment node
// Nunjucks renders in Node: the package loads there, with no HTMLElement (tasks.md P73-T2).
import { expect, test } from "vitest";

test("the client runtime can be imported where there is no DOM", async () => {
    expect(globalThis.HTMLElement).toBeUndefined();
    const { DataGrid, toCsv } = await import("./data-grid.client.js");
    expect(DataGrid.observedAttributes).toContain("label");
    expect(toCsv({ headers: ["Name"], rows: [["Ann"]] })).toContain("Ann");
});
