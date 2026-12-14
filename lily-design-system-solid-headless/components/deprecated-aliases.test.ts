// Deprecated aliases, kept for one minor release after a rename. Remove an entry when its alias is removed.
// Lives here rather than beside the component, because bin/sync-example-components copies component tests
// into the example apps, which have no package barrel.
import { describe, expect, test } from "vitest";

describe("deprecated aliases", () => {
    // Renamed inline-edit-form on 2026-12-14 (tasks.md P84-T4).
    // The whole barrel loads here, which can take seconds in a full parallel run.
    test("EditableForm is InlineEditForm", async () => {
        const lily = await import("../index");
        expect(lily.EditableForm).toBe(lily.InlineEditForm);
    }, 30_000);
});
