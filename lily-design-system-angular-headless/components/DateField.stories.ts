import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { DateField } from "./DateField";

const meta: Meta<DateField> = {
    title: "Headless/DateField",
    component: DateField,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<DateField>;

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
        value: "2019-03",
        name: "start",
    },
    render: (args) => ({
        moduleMetadata: { imports: [DateField] },
        props: args,
        template: `<form><lily-date-field [label]="label" [monthLabel]="monthLabel" [yearLabel]="yearLabel" [order]="order" [precision]="precision" [value]="value" [name]="name" /><button type="reset">Reset</button></form>`,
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
