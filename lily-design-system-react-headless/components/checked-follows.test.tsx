// A `checked` that changes after the first render is shown (tasks.md P96-T58): saved data that arrives later, say.
import { createRef, type ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import RadioInput from "./RadioInput";
import ColorRadioInput from "./ColorRadioInput";
import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput";
import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput";
import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput";
import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput";
import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput";
import RedOrangeYellowGreenBlueRadioInput from "./RedOrangeYellowGreenBlueRadioInput";
import TaskListItem from "./TaskListItem";

describe.each([
    ["RadioInput", RadioInput],
    ["ColorRadioInput", ColorRadioInput],
    ["EmojiCharacterRadioInput", EmojiCharacterRadioInput],
    ["FiveFaceRatingRadioInput", FiveFaceRatingRadioInput],
    ["FiveStarRatingRadioInput", FiveStarRatingRadioInput],
    ["NetPromoterScoreRadioInput", NetPromoterScoreRadioInput],
    ["RedAmberGreenRadioInput", RedAmberGreenRadioInput],
    ["RedOrangeYellowGreenBlueRadioInput", RedOrangeYellowGreenBlueRadioInput],
    ["TaskListItem", TaskListItem],
] as [string, ComponentType<Record<string, unknown>>][])("%s", (name, Subject) => {
    test("follows a changed checked prop both ways, and keeps a person's choice otherwise", async () => {
        const props = { label: "l", value: "v", name: "group" };
        const view = render(
            <Subject
                {...props}
                checked={false}
            />,
        );
        const input = view.container.querySelector("input")!;
        for (const checked of [true, false]) {
            view.rerender(
                <Subject
                    {...props}
                    checked={checked}
                />,
            );
            expect(input.checked).toBe(checked);
        }
        await userEvent.setup().click(input);
        view.rerender(
            <Subject
                {...props}
                checked={false}
                className="changed"
            />,
        );
        expect(input.checked).toBe(true);
    });

    test.runIf(name !== "TaskListItem")("still gives the consumer the input through ref", () => {
        const ref = createRef<HTMLInputElement>();
        render(
            <Subject
                label="l"
                ref={ref}
            />,
        );
        expect(ref.current).toBe(screen.getByRole("radio"));
    });
});
