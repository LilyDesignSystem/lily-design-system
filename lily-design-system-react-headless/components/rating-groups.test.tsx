import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import ColorRadioGroup from "./ColorRadioGroup";
import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup";
import FiveFaceRatingRadioGroup from "./FiveFaceRatingRadioGroup";
import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup";
import NetPromoterScoreRadioGroup from "./NetPromoterScoreRadioGroup";
import RedAmberGreenRadioGroup from "./RedAmberGreenRadioGroup";
import RedOrangeYellowGreenBlueRadioGroup from "./RedOrangeYellowGreenBlueRadioGroup";

for (const [name, Group] of Object.entries({
    ColorRadioGroup,
    EmojiCharacterRadioGroup,
    FiveFaceRatingRadioGroup,
    FiveStarRatingRadioGroup,
    NetPromoterScoreRadioGroup,
    RedAmberGreenRadioGroup,
    RedOrangeYellowGreenBlueRadioGroup,
})) {
    test(name + " keeps the question as its name when a forwarded label is blank", () => {
        const view = (label: string, override: string) => (
            <Group
                label={label}
                aria-label={override}
            >
                <legend>Feedback</legend>
                <label>
                    <input type="radio" />
                    Good
                </label>
            </Group>
        );
        const { rerender } = render(view("Your rating", "  "));
        const group = screen.getByRole("radiogroup", { name: "Your rating" });
        rerender(view("Your rating", "Quality"));
        expect(screen.getByRole("radiogroup", { name: "Quality" })).toBe(group);
        rerender(view("  ", ""));
        expect(screen.getByRole("radiogroup", { name: "Feedback" })).toBe(group);
        expect(group.hasAttribute("aria-label")).toBe(false);
    });
}
