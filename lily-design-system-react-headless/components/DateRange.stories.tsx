import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import DateRange from "./DateRange";

const meta = {
    title: "Headless/DateRange",
    component: DateRange,
    tags: ["autodocs"],
    args: { label: "Travel dates", startLabel: "Departure", endLabel: "Return" },
    render: (args) => (
        <form>
            <DateRange {...args} />
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof DateRange>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const start = canvas.getByLabelText("Departure");
        const end = canvas.getByLabelText("Return");
        await userEvent.type(start, "2026-05-20");
        await userEvent.type(end, "2026-05-24");
        await expect(start).toHaveValue("2026-05-20");
        await expect(end).toHaveValue("2026-05-24");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(start).toHaveValue("");
        await expect(end).toHaveValue("");
    },
};
