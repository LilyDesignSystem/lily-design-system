import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import CalendarRangePicker from "./CalendarRangePicker";

const meta = {
    title: "Headless/CalendarRangePicker",
    component: CalendarRangePicker,
    tags: ["autodocs"],
    args: {
        label: "Travel dates",
        children: (
            <>
                <label>
                    Arrival
                    <input type="date" />
                </label>
                <label>
                    Departure
                    <input type="date" />
                </label>
            </>
        ),
    },
    render: (args) => <CalendarRangePicker {...args} />,
} satisfies Meta<typeof CalendarRangePicker>;

export default meta;
type Story = StoryObj<typeof CalendarRangePicker>;

export const Default: Story = {
    play: async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Travel dates" });
        await expect(group).toContainElement(canvas.getByLabelText("Arrival"));
        await expect(group).toContainElement(canvas.getByLabelText("Departure"));
    },
};
