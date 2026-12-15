// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so
// a note added later is announced; live={null} keeps the role and leaves aria-live out, so a modal manager can hide it.
import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Alert from "./Alert";
import Notification from "./Notification";
import Toast from "./Toast";

describe("live regions (P85-T5)", () => {
    test("empty, each has no text, not even whitespace", () => {
        for (const node of [
            <Alert key="a">{undefined}</Alert>,
            <Notification key="n">{undefined}</Notification>,
            <Toast key="t">{undefined}</Toast>,
        ]) {
            const { container, unmount } = render(node as never);
            expect(container.firstElementChild!.textContent).toBe("");
            unmount();
        }
    });

    test("live={null} keeps the role and renders no aria-live", () => {
        const cases: [React.ReactElement, string][] = [
            [
                <Alert
                    live={null}
                    key="a"
                >
                    {undefined}
                </Alert>,
                "alert",
            ],
            [
                <Notification
                    live={null}
                    key="n"
                >
                    x
                </Notification>,
                "status",
            ],
            [
                <Toast
                    live={null}
                    key="t"
                >
                    x
                </Toast>,
                "status",
            ],
        ];
        for (const [node, role] of cases) {
            const { container, unmount } = render(node);
            const region = container.firstElementChild!;
            expect(region.getAttribute("role")).toBe(role);
            expect(region.hasAttribute("aria-live")).toBe(false);
            unmount();
        }
    });
});
