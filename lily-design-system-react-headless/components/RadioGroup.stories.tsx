import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import RadioGroup from "./RadioGroup";
import Label from "./Label";
import RadioInput from "./RadioInput";

const meta = {
    title: "Headless/RadioGroup",
    component: RadioGroup,
    tags: ["autodocs"],
    args: {
        children: (
            <>
                <legend>Delivery</legend>
                <Label>
                    <RadioInput
                        name="delivery"
                        value="collect"
                        checked
                    />{" "}
                    Collect
                </Label>
                <Label>
                    <RadioInput
                        name="delivery"
                        value="post"
                    />{" "}
                    Post
                </Label>
            </>
        ),
    },
    render: (args) => <RadioGroup {...args} />,
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Delivery" });
        const post = canvas.getByRole("radio", { name: "Post" });
        await expect(group).toContainElement(post);
        await userEvent.click(post);
        await expect(post).toBeChecked();
        await expect(canvas.getByRole("radio", { name: "Collect" })).not.toBeChecked();
    },
};
