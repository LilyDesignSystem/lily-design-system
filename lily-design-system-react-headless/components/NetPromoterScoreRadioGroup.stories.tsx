import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NetPromoterScoreRadioGroup from "./NetPromoterScoreRadioGroup";
import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput";
import Label from "./Label";

const options = [
    { value: "0", label: "0 — Not at all likely" },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
    { value: "4", label: "4" },
    { value: "5", label: "5" },
    { value: "6", label: "6" },
    { value: "7", label: "7" },
    { value: "8", label: "8" },
    { value: "9", label: "9" },
    { value: "10", label: "10 — Extremely likely" },
];
const meta = {
    title: "Headless/NetPromoterScoreRadioGroup",
    component: NetPromoterScoreRadioGroup,
    tags: ["autodocs"],
    args: { children: null },
    render: (args) => (
        <form aria-label="Preferences">
            <NetPromoterScoreRadioGroup {...args}>
                <legend>How likely are you to recommend us?</legend>
                {options.map(({ value, label }, index) => (
                    <Label key={value}>
                        <NetPromoterScoreRadioInput
                            name="score"
                            value={value}
                            checked={index === 0}
                        />{" "}
                        {label}
                    </Label>
                ))}
            </NetPromoterScoreRadioGroup>
        </form>
    ),
} satisfies Meta<typeof NetPromoterScoreRadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", {
            name: "How likely are you to recommend us?",
        });
        const first = canvas.getByRole("radio", { name: options[0].label });
        const next = canvas.getByRole("radio", { name: options[1].label });
        await expect(group).toContainElement(first);
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toBeChecked();
        await expect(first).not.toBeChecked();
        const form = canvas.getByRole("form") as HTMLFormElement;
        await expect(new FormData(form).getAll("score")).toEqual([options[1].value]);
    },
};
