import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { PasswordInputOrTextInputDiv } from "./PasswordInputOrTextInputDiv";

const meta: Meta<PasswordInputOrTextInputDiv> = {
    title: "Headless/PasswordInputOrTextInputDiv",
    component: PasswordInputOrTextInputDiv,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<PasswordInputOrTextInputDiv>;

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
