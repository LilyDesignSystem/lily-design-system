import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.vue";

const meta = {
    title: "Headless/PasswordInputOrTextInputDiv",
    component: PasswordInputOrTextInputDiv,
    tags: ["autodocs"],
    render: (args) => ({
        components: { PasswordInputOrTextInputDiv },
        setup: () => ({ args }),
        template: '<PasswordInputOrTextInputDiv v-bind="args" />',
    }),
} satisfies Meta<typeof PasswordInputOrTextInputDiv>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Password", toggleLabel: "Show password" },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Password");
        const toggle = canvas.getByRole("button", { name: "Show password" });
        await userEvent.type(field, "sample");
        await userEvent.click(toggle);
        await expect(field).toHaveAttribute("type", "text");
        await expect(toggle).toHaveAttribute("aria-pressed", "true");
        await userEvent.keyboard(" ");
        await expect(field).toHaveAttribute("type", "password");
        await expect(field).toHaveValue("sample");
    },
};

export const Disabled: Story = {
    args: { label: "Password", toggleLabel: "Show password", disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByLabelText("Password")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};

export const WithoutToggle: Story = {
    args: { label: "Password", toggleLabel: "Show password", showToggle: false },
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
        await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "password");
    },
};
