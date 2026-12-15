// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): aria-controls names the region only while it is
// mounted, and focus follows the region.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";
import Expander from "./Expander";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Expander (P85-T7)", () => {
    test("aria-controls names the region only while it is mounted", async () => {
        const { container } = render(() => (
            <Expander label="Details">
                <input aria-label="Name" />
            </Expander>
        ));
        const button = container.querySelector(".expander > button")!;
        expect(button.hasAttribute("aria-controls")).toBe(false);
        fireEvent.click(button);
        await tick();
        expect(
            document.getElementById(button.getAttribute("aria-controls")!)!.getAttribute("role"),
        ).toBe("region");
    });

    test("focusOnOpen moves focus to the first control on opening, never on the first render", async () => {
        const { container } = render(() => (
            <>
                <Expander
                    label="Open"
                    expanded
                    focusOnOpen
                >
                    <input aria-label="First" />
                </Expander>
                <Expander
                    label="Details"
                    focusOnOpen
                >
                    <input aria-label="Name" />
                </Expander>
            </>
        ));
        await tick();
        expect(document.activeElement).toBe(document.body);
        const button = container.querySelectorAll<HTMLButtonElement>(".expander > button")[1];
        button.focus();
        fireEvent.click(button);
        await tick();
        expect(document.activeElement).toBe(container.querySelector("[aria-label=Name]"));
    });

    test("without focusOnOpen, opening leaves focus on the trigger", async () => {
        const { container } = render(() => (
            <Expander label="Details">
                <input aria-label="Name" />
            </Expander>
        ));
        const button = container.querySelector<HTMLButtonElement>(".expander > button")!;
        button.focus();
        fireEvent.click(button);
        await tick();
        expect(document.activeElement).toBe(button);
    });
});
