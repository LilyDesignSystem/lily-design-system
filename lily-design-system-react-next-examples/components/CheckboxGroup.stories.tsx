import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import CheckboxGroup from "./CheckboxGroup";
import Label from "./Label";
import CheckboxInput from "./CheckboxInput";

const meta = {
    title: "Headless/CheckboxGroup",
    component: CheckboxGroup,
    tags: ["autodocs"],
    args: {
        children: (
            <>
                <legend>Contact methods</legend>
                <Label>
                    <CheckboxInput
                        name="contact"
                        value="phone"
                    />{" "}
                    Phone
                </Label>
                <Label>
                    <CheckboxInput
                        name="contact"
                        value="email"
                    />{" "}
                    Email
                </Label>
            </>
        ),
    },
    render: (args) => <CheckboxGroup {...args} />,
} satisfies Meta<typeof CheckboxGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("group", { name: "Contact methods" });
        const phone = canvas.getByRole("checkbox", { name: "Phone" });
        await expect(group).toContainElement(phone);
        await userEvent.click(phone);
        await expect(phone).toBeChecked();
        await expect(canvas.getByRole("checkbox", { name: "Email" })).not.toBeChecked();
    },
};
