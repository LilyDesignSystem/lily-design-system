// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live={null} keeps the role and leaves aria-live out, so a modal manager can hide it.
import { render } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";
import Alert from "./Alert";
import Notification from "./Notification";
import Toast from "./Toast";

describe("live regions (P85-T5)", () => {
    test("empty, each has no text, not even whitespace", () => {
        expect(
            render(() => <Alert>{undefined}</Alert>).container.firstElementChild!.textContent,
        ).toBe("");
        expect(
            render(() => <Notification>{undefined}</Notification>).container.firstElementChild!
                .textContent,
        ).toBe("");
        expect(
            render(() => <Toast>{undefined}</Toast>).container.firstElementChild!.textContent,
        ).toBe("");
    });

    test("live={null} keeps the role and renders no aria-live", () => {
        const regions = [
            [render(() => <Alert live={null}>{undefined}</Alert>).container, "alert"],
            [render(() => <Notification live={null}>x</Notification>).container, "status"],
            [render(() => <Toast live={null}>x</Toast>).container, "status"],
        ] as const;
        for (const [container, role] of regions) {
            const region = container.firstElementChild!;
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
        }
    });
});
