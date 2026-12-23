import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import ChatComposer from "./ChatComposer";

const meta = {
    title: "Headless/ChatComposer",
    component: ChatComposer,
    tags: ["autodocs"],
    args: { label: "Message", sendLabel: "Send", stopLabel: "Stop" },
    render: (args) => <ChatComposer {...args} />,
} satisfies Meta<typeof ChatComposer>;
export default meta;
type Story = StoryObj<typeof ChatComposer>;

export const Default: Story = {
    args: { onSend: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const field = canvas.getByRole("textbox", { name: "Message" });
        await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
        await userEvent.type(field, "Hello{Shift>}{Enter}{/Shift}Team");
        await expect(field).toHaveAttribute("rows", "2");
        await userEvent.keyboard("{Enter}");
        await expect(args.onSend).toHaveBeenCalledWith("Hello\nTeam");
        await expect(field).toHaveValue("Hello\nTeam");
    },
};

export const ReplyInProgress: Story = {
    args: { busy: true, onStop: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
        await expect(args.onStop).toHaveBeenCalledTimes(1);
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    },
};

export const RequiredConfirmation: Story = {
    args: {
        value: "Draft",
        onSend: fn(),
        children: (
            <label>
                <input
                    type="checkbox"
                    required
                />
                Confirm delivery
            </label>
        ),
    },
    play: async ({ canvas, userEvent, args }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.click(field);
        await userEvent.keyboard("{Enter}");
        await expect(args.onSend).not.toHaveBeenCalled();
        await userEvent.click(canvas.getByRole("checkbox"));
        await userEvent.click(field);
        await userEvent.keyboard("{Enter}");
        await expect(args.onSend).toHaveBeenCalledTimes(1);
    },
};
