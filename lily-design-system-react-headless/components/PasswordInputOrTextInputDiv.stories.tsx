import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv";
const meta = {
    title: "Headless/PasswordInputOrTextInputDiv",
    component: PasswordInputOrTextInputDiv,
    tags: ["autodocs"],
    args: { label: "Password", toggleLabel: "Show password" },
    render: (args) => <PasswordInputOrTextInputDiv {...args} />,
} satisfies Meta<typeof PasswordInputOrTextInputDiv>;

export default meta;
type Story = StoryObj<typeof PasswordInputOrTextInputDiv>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Password");
        const toggle = canvas.getByRole("button", { name: "Show password" });
        await userEvent.type(field, "sample");
        await userEvent.click(toggle);
        await expect(toggle).toHaveAttribute("aria-pressed", "true");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.keyboard(" ");
        await expect(field).toHaveAttribute("type", "password");
        await expect(field).toHaveValue("sample");
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByLabelText("Password")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};

export const WithoutToggle: Story = {
    args: { showToggle: false },
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
        await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "password");
    },
};

export const WithGuidance: Story = {
    args: {
        label: undefined,
        "aria-label": "Password",
        "aria-describedby": "PasswordInputOrTextInputDiv-hint",
    },
    render: (args) => (
        <>
            <p id="PasswordInputOrTextInputDiv-hint">Use your current password.</p>
            <PasswordInputOrTextInputDiv {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Password", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Use your current password.");
    },
};
