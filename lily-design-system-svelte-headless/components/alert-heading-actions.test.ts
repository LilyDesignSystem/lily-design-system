// Alert heading level and actions from the Roadmaps integration (tasks.md P85-T7, finding 21): a first-load panel needs a
// real heading, and a refresh warning a retry action under the message.
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import Alert from "./Alert/Alert.svelte";

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));
const button = createRawSnippet(() => ({ render: () => '<button type="button">Retry</button>' }));

describe("Alert (P85-T7)", () => {
    test("headingLevel renders a real heading with the alert-heading class", () => {
        const { container } = render(Alert, {
            props: { heading: "Could not load", headingLevel: 2, children: text("Try again.") },
        });
        const heading = container.querySelector("h2.alert-heading")!;
        expect(heading.textContent).toBe("Could not load");
        expect(container.querySelector("strong")).toBeNull();
    });

    test("without headingLevel the heading stays <p><strong>", () => {
        const { container } = render(Alert, {
            props: { heading: "Saved", children: text("Done.") },
        });
        expect(container.querySelector("p > strong")!.textContent).toBe("Saved");
        expect(container.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull();
    });

    test("actions render after the message, in alert-actions", () => {
        const { container } = render(Alert, {
            props: { heading: "Out of date", children: text("Refresh the page."), actions: button },
        });
        const alert = container.querySelector(".alert")!;
        expect(alert.lastElementChild!.className).toBe("alert-actions");
        expect(alert.lastElementChild!.querySelector("button")!.textContent).toBe("Retry");
        expect(container.querySelector(".alert-actions")).not.toBeNull();
    });

    test("with no actions there is no alert-actions element, and an empty alert is still empty", () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- an empty alert has no children on purpose
        const { container } = render(Alert as any, { props: {} });
        expect(container.querySelector(".alert-actions")).toBeNull();
        expect(container.querySelector(".alert")!.textContent).toBe("");
    });
});
