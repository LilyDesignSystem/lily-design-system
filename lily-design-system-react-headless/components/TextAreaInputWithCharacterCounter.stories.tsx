import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter";
const meta = {
    title: "Headless/TextAreaInputWithCharacterCounter",
    component: TextAreaInputWithCharacterCounter,
    tags: ["autodocs"],
    args: { label: "Feedback", maxLength: 100 },
    render: (args) => <TextAreaInputWithCharacterCounter {...args} />,
} satisfies Meta<typeof TextAreaInputWithCharacterCounter>;

export default meta;
type Story = StoryObj<typeof TextAreaInputWithCharacterCounter>;

export const Default: Story = {
    args: { onChange: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const field = canvas.getByRole("textbox", { name: "Feedback" });
        await userEvent.type(field, "Hello");
        await expect(field).toHaveValue("Hello");
        await expect(args.onChange).toHaveBeenLastCalledWith("Hello");
        await expect(canvas.getByText("5 / 100", { selector: "[aria-hidden]" })).toBeVisible();
    },
};

export const ShortLimit: Story = {
    args: { maxLength: 4, counterTemplate: "{count} of {max}" },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.type(field, "ABCDE");
        await expect(field).toHaveValue("ABCD");
        await expect(canvas.getByText("4 of 4", { selector: "[aria-hidden]" })).toBeVisible();
    },
};

export const WithGuidance: Story = {
    args: {
        label: undefined,
        "aria-label": "Comments",
        "aria-describedby": "advice",
        announceDelay: 0,
    },
    render: (args) => (
        <>
            <p id="advice">Leave out personal details.</p>
            <TextAreaInputWithCharacterCounter {...args} />
        </>
    ),
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Comments" });
        await userEvent.type(field, "Yes");
        await expect(canvas.getByRole("status")).toHaveTextContent("3 / 100");
        await expect(field).toHaveAccessibleDescription(/Leave out personal details/);
    },
};
