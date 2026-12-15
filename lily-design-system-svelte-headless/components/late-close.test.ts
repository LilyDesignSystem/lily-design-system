// A dialog already taken out of the page closes late: its close event must not reach the open binding (tasks.md P85-T19,
// from the Roadmaps integration). Dialog has its own test; these are the other modal overlays.
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";

import AlertDialog from "./AlertDialog/AlertDialog.svelte";
import Drawer from "./Drawer/Drawer.svelte";
import FileDialog from "./FileDialog/FileDialog.svelte";
import LightboxDialog from "./LightboxDialog/LightboxDialog.svelte";
import Sheet from "./Sheet/Sheet.svelte";
import SlideOutDrawer from "./SlideOutDrawer/SlideOutDrawer.svelte";

const children = createRawSnippet(() => ({ render: () => "<p>Body</p>" }));
const cases: [string, unknown, Record<string, unknown>][] = [
    ["AlertDialog", AlertDialog, { title: "Confirm", label: "Confirm" }],
    ["Drawer", Drawer, { label: "Filters" }],
    ["FileDialog", FileDialog, { label: "Files" }],
    ["LightboxDialog", LightboxDialog, { label: "Photo" }],
    ["Sheet", Sheet, { label: "Actions" }],
    ["SlideOutDrawer", SlideOutDrawer, { label: "Menu" }],
];

describe("late close events", () => {
    for (const [name, Component, props] of cases) {
        test(`${name} ignores a close event from a dialog taken out of the page, and closes on a live one`, async () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { container, rerender } = render(Component as any, {
                props: { ...props, children, open: true },
            });
            const old = container.querySelector("dialog")!;
            await rerender({ open: false });
            await rerender({ open: true });
            const current = container.querySelector("dialog")!;
            expect(current).not.toBe(old);
            old.dispatchEvent(new Event("close"));
            await Promise.resolve();
            expect(container.querySelector("dialog")).toBe(current);
            current.dispatchEvent(new Event("close"));
            await Promise.resolve();
            expect(container.querySelector("dialog")).toBeNull();
        });
    }
});
