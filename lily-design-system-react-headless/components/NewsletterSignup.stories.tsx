import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NewsletterSignup from "./NewsletterSignup";

const meta = {
    title: "Headless/NewsletterSignup",
    component: NewsletterSignup,
    tags: ["autodocs"],
    args: {
        label: "News",
        emailLabel: "Email address",
        method: "post",
        submitLabel: "Subscribe",
        onSubmit: (event) => event.preventDefault(),
    },
    render: (args) => <NewsletterSignup {...args} />,
} satisfies Meta<typeof NewsletterSignup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form");
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing form");
        await userEvent.type(canvas.getByRole("textbox"), "reader@example.org{Enter}");
        await expect(new FormData(form).get("email")).toBe("reader@example.org");
    },
};

export const Submitting: Story = {
    args: { state: "submitting" },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("form")).toHaveAttribute("aria-busy", "true");
        await expect(canvas.getByRole("textbox")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};
