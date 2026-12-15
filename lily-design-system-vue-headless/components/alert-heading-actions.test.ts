// Alert heading level and actions from the Roadmaps integration (tasks.md P85-T7, finding 21): a first-load panel needs a
// real heading, and a refresh warning a retry action under the message.
import { render } from "@testing-library/vue";
import { h } from "vue";
import { describe, expect, test } from "vitest";
import Alert from "./Alert.vue";

describe("Alert (P85-T7)", () => {
    test("headingLevel renders a real heading with the alert-heading class", () => {
        const { container } = render(Alert, {
            props: { heading: "Could not load", headingLevel: 2 },
            slots: { default: "Try again." },
        });
        expect(container.querySelector("h2.alert-heading")!.textContent).toBe("Could not load");
        expect(container.querySelector("strong")).toBeNull();
    });

    test("without headingLevel the heading stays <p><strong>, and there is no actions element", () => {
        const { container } = render(Alert, {
            props: { heading: "Saved" },
            slots: { default: "Done." },
        });
        expect(container.querySelector("p > strong")!.textContent).toBe("Saved");
        expect(container.querySelector("h1, h2, h3, h4, h5, h6, .alert-actions")).toBeNull();
    });

    test("actions render after the message, in alert-actions", () => {
        const { container } = render(Alert, {
            props: { heading: "Out of date" },
            slots: {
                default: "Refresh the page.",
                actions: () => h("button", { type: "button" }, "Retry"),
            },
        });
        const last = container.querySelector(".alert")!.lastElementChild!;
        expect(last.className).toBe("alert-actions");
        expect(last.querySelector("button")!.textContent).toBe("Retry");
    });
});
