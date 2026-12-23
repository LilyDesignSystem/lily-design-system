import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Label from "./Label";
import CheckboxInput from "./CheckboxInput";

const meta = {
    title: "Headless/Label",
    component: Label,
    tags: ["autodocs"],
    args: {
        children: (
            <>
                Subscribe <CheckboxInput />
            </>
        ),
    },
    render: (args) => <Label {...args} />,
} satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByText("Subscribe"));
        await expect(canvas.getByRole("checkbox", { name: "Subscribe" })).toBeChecked();
    },
};
