import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import DateTimeNowInput from "./DateTimeNowInput";

const meta = {
    title: "Headless/DateTimeNowInput",
    component: DateTimeNowInput,
    tags: ["autodocs"],
} satisfies Meta<typeof DateTimeNowInput>;

export default meta;
type Story = StoryObj<typeof DateTimeNowInput>;

export const Default: Story = {
    render: (args) => (
        <form>
            <DateTimeNowInput {...args} />
            <button type="reset">Reset</button>
        </form>
    ),
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Now" }));
        const date = canvas.getByLabelText("Date");
        const time = canvas.getByLabelText("Time");
        await expect(date).not.toHaveValue("");
        await expect(time).not.toHaveValue("");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(date).toHaveValue("");
        await expect(time).toHaveValue("");
    },
    args: { label: "Appointment", dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" },
};
