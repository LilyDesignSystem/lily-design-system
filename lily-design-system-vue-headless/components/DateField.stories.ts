import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import DateField from "./DateField.vue";

const meta = {
    title: "Headless/DateField",
    component: DateField,
    tags: ["autodocs"],
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Date of birth",
        dayLabel: "Day",
        monthLabel: "Month",
        yearLabel: "Year",
        order: "dmy",
    },
};

export const StartMonth: Story = {
    args: {
        label: "Start month",
        monthLabel: "Month",
        yearLabel: "Year",
        order: "dmy",
        precision: "month",
        modelValue: "2019-03",
        name: "start",
    },
    render: (args) => ({
        components: { DateField },
        setup: () => ({ args }),
        template: `<form><DateField v-bind="args"/><button type="reset">Reset</button></form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const month = canvas.getByRole("textbox", { name: "Month" });
        const year = canvas.getByRole("textbox", { name: "Year" });
        await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
        await userEvent.clear(month);
        await userEvent.type(month, "9");
        await expect(month).toHaveFocus();
        await expect(month).toHaveValue("9");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(month).toHaveValue("03"));
        await expect(year).toHaveValue("2019");
    },
};
