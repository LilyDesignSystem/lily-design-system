import { render, screen, fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import type RadioInput from "./RadioInput";
import ColorRadioInput from "./ColorRadioInput";
import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput";
import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput";
import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput";
import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput";
import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput";
import RedOrangeYellowGreenBlueRadioInput from "./RedOrangeYellowGreenBlueRadioInput";

for (const [name, Input] of Object.entries({
    ColorRadioInput: (props: React.ComponentProps<typeof RadioInput> & { value: string }) => (
        <ColorRadioInput
            color={props.value}
            {...props}
        />
    ),
    EmojiCharacterRadioInput,
    FiveFaceRatingRadioInput,
    FiveStarRatingRadioInput,
    NetPromoterScoreRadioInput,
    RedAmberGreenRadioInput,
    RedOrangeYellowGreenBlueRadioInput,
})) {
    function option(
        value: string,
        props: { checked?: boolean; type?: string; label?: string; "aria-label"?: string },
    ) {
        return (
            <Input
                name="rating"
                value={value}
                {...props}
            />
        );
    }
    test(name + " remains a single-choice radio after spreading input attributes", () => {
        const { container } = render(
            <form>
                {option("blue", { type: "text", checked: true, label: "Blue" })}
                {option("red", { type: "text", label: "Red" })}
            </form>,
        );
        const form = container.querySelector("form")!;
        const values = () => new FormData(form).getAll("rating");
        expect(values()).toEqual(["blue"]);
        fireEvent.click(screen.getByRole("radio", { name: "Red" }));
        expect(values()).toEqual(["red"]);
        form.reset();
        expect(values()).toEqual(["blue"]);
    });
    test(name + " keeps an explicit name and permits a wrapping label", () => {
        const { rerender } = render(option("blue", { label: "Blue", "aria-label": " " }));
        expect(screen.getByRole("radio", { name: "Blue" })).toBeTruthy();
        rerender(<label>Ocean{option("blue", { label: "  " })}</label>);
        expect(screen.getByRole("radio", { name: "Ocean" }).hasAttribute("aria-label")).toBe(false);
    });
}
test("a color radio keeps its custom property when the consumer supplies a style", () => {
    const view = (color: string) => (
        <ColorRadioInput
            color={color}
            label="Colour"
            style={{ margin: "2px" }}
        />
    );
    const { rerender } = render(view("blue"));
    const input = screen.getByRole("radio");
    expect(input.style.getPropertyValue("--color-radio-input-color")).toBe("blue");
    rerender(view("red"));
    expect(input.style.getPropertyValue("--color-radio-input-color")).toBe("red");
    expect(input.style.margin).toBe("2px");
});
