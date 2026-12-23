import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import InputWithMask from "./InputWithMask";

const meta = {
    title: "Headless/InputWithMask",
    component: InputWithMask,
    tags: ["autodocs"],
    args: { label: "Booking code, three letters then two digits", mask: "AAA-00" },
    render: (args) => <InputWithMask {...args} />,
} satisfies Meta<typeof InputWithMask>;
export default meta;
type Story = StoryObj<typeof InputWithMask>;

export const Default: Story = {
    args: { onInput: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.type(field, "ABC-12");
        await expect(field).toHaveValue("ABC-12");
        await expect(args.onInput).toHaveBeenCalled();
        await expect(canvas.getByText("AAA-00")).toHaveAttribute("aria-hidden", "true");
    },
};
export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    },
};

export const WithGuidance: Story = {
    args: {
        label: undefined,
        "aria-label": "Booking code",
        "aria-describedby": "InputWithMask-hint",
    },
    render: (args) => (
        <>
            <p id="InputWithMask-hint">Enter three letters and two digits.</p>
            <InputWithMask {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Booking code", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Enter three letters and two digits.");
    },
};
