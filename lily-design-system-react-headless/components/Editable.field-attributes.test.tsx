// A caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Editable from "./Editable";

describe("Editable: a caller's field attributes", () => {
    test("name and describe its button, then hand the error state to the input", () => {
        const { container } = render(
            <Editable
                label=""
                value="Ada"
                aria-labelledby="heading"
                aria-invalid="true"
                aria-describedby="hint"
            />,
        );
        const button = screen.getByRole("button");
        expect(button.getAttribute("aria-labelledby")).toBe(`${button.id} heading`);
        expect(button.getAttribute("aria-describedby")).toBe("hint");
        expect(container.firstElementChild!.hasAttribute("aria-describedby")).toBe(false);
        fireEvent.click(button);
        const input = container.querySelector("input")!;
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(input.getAttribute("aria-describedby")).toBe("hint");
    });

    test("a given name is added to the button's value", () => {
        render(
            <Editable
                label=""
                value="Ada"
                aria-label="Name"
            />,
        );
        expect(screen.getByRole("button").getAttribute("aria-label")).toBe("Ada, Name");
    });
});
