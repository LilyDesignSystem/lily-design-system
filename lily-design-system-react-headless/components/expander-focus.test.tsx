// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): aria-controls names the region only while it is
// mounted, and focus follows the region.
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Expander from "./Expander";

const content = (
    <>
        <input aria-label="Name" />
        <button type="button">Done</button>
    </>
);

describe("Expander (P85-T7)", () => {
    test("aria-controls names the region only while it is mounted", () => {
        const { container } = render(<Expander label="Details">{content}</Expander>);
        const button = container.querySelector(".expander > button")!;
        expect(button.hasAttribute("aria-controls")).toBe(false);
        fireEvent.click(button);
        expect(
            document.getElementById(button.getAttribute("aria-controls")!)!.getAttribute("role"),
        ).toBe("region");
    });

    test("focusOnOpen moves focus to the first control on opening, never on the first render", () => {
        const { container } = render(
            <Expander
                label="Details"
                focusOnOpen
            >
                {content}
            </Expander>,
        );
        const button = container.querySelector<HTMLButtonElement>(".expander > button")!;
        button.focus();
        fireEvent.click(button);
        expect(document.activeElement).toBe(container.querySelector("[role=region] input"));
    });

    test("an expander that starts open does not take focus, and without focusOnOpen opening leaves it alone", () => {
        const { container } = render(
            <>
                <Expander
                    label="Open"
                    expanded
                    focusOnOpen
                >
                    {content}
                </Expander>
                <Expander label="Plain">{content}</Expander>
            </>,
        );
        expect(document.activeElement).toBe(document.body);
        const plain = container.querySelectorAll<HTMLButtonElement>(".expander > button")[1];
        plain.focus();
        fireEvent.click(plain);
        expect(document.activeElement).toBe(plain);
    });
});
