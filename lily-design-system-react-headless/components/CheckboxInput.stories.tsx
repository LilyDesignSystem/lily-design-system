import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import CheckboxInput from "./CheckboxInput";
import Label from "./Label";

const meta = {
    title: "Headless/CheckboxInput",
    component: CheckboxInput,
    tags: ["autodocs"],
    args: { name: "alerts", value: "weekly" },
    render: (args) => (
        <form aria-label="Preferences">
            <Label>
                <CheckboxInput {...args} /> Weekly alerts
            </Label>
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof CheckboxInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const checkbox = canvas.getByRole("checkbox", { name: "Weekly alerts" });
        await userEvent.click(checkbox);
        await expect(checkbox).toBeChecked();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(checkbox).not.toBeChecked());
    },
};
