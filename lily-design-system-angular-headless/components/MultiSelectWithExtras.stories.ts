import type { Meta, StoryObj } from "@storybook/angular";
import { MultiSelectWithExtras } from "./MultiSelectWithExtras";

const meta: Meta<MultiSelectWithExtras> = {
    title: "Headless/MultiSelectWithExtras",
    component: MultiSelectWithExtras,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<MultiSelectWithExtras>;

export const Default: Story = {
    args: { label: "Working days", name: "day" },
    render: (args) => ({
        props: args,
        template:
            '<form><lily-multi-select-with-extras [label]="label" [name]="name"><option value="mon">Monday</option><option value="tue">Tuesday</option></lily-multi-select-with-extras></form>',
    }),
};
