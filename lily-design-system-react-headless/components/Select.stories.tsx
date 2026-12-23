import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import Option from "./Option";
import Select from "./Select";

const meta = {
    title: "Headless/Select",
    component: Select,
    tags: ["autodocs"],
    args: {
        label: "Language",
        "aria-label": "",
        children: (
            <>
                <Option value="en">English</Option>
                <Option value="es">Spanish</Option>
            </>
        ),
    },
    render: (args) => <Select {...args} />,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Language" });
        await expect(field).toHaveProperty("multiple", false);
        await userEvent.selectOptions(field, "es");
        await expect(field).toHaveValue("es");
        await expect(args.onChange).toHaveBeenLastCalledWith("es");
        await expect(
            canvas.getByRole("option", { name: "Spanish", selected: true }),
        ).toBeInTheDocument();
    },
};
