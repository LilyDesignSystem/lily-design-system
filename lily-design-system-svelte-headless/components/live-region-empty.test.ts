// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live={null} keeps the role and leaves aria-live out, so a modal manager can hide it.
import { render } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import Alert from "./Alert/Alert.svelte";
import Notification from "./Notification/Notification.svelte";
import Toast from "./Toast/Toast.svelte";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const regions: [string, any, string][] = [
    ["Alert", Alert, "alert"],
    ["Notification", Notification, "status"],
    ["Toast", Toast, "status"],
];

describe("live regions (P85-T5)", () => {
    for (const [name, Component, role] of regions) {
        test(`${name}: empty, it has no text, not even whitespace`, () => {
            const { container } = render(Component, { props: {} });
            const region = container.querySelector(`.${name.toLowerCase()}`)!;
            expect(region.textContent).toBe("");
        });

        test(`${name}: live={null} keeps role="${role}" and renders no aria-live`, () => {
            const { container } = render(Component, { props: { live: null } });
            const region = container.querySelector(`.${name.toLowerCase()}`)!;
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
        });
    }
});
