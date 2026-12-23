import type { Meta, StoryObj } from "@storybook/angular";
import { SelectWithExtras } from "./SelectWithExtras";

const meta: Meta<SelectWithExtras> = {
    title: "Headless/SelectWithExtras",
    component: SelectWithExtras,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<SelectWithExtras>;

export const Default: Story = {
    args: { label: "Working days", name: "day" },
    render: (args) => ({
        props: args,
        template:
            '<form><lily-select-with-extras [label]="label" [name]="name"><option value="mon">Monday</option><option value="tue">Tuesday</option></lily-select-with-extras></form>',
    }),
};
