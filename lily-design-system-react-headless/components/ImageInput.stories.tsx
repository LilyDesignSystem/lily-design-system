import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import ImageInput from "./ImageInput";

const meta = {
    title: "Headless/ImageInput",
    component: ImageInput,
    tags: ["autodocs"],
    args: {
        alt: "Send",
        src:
            "data:image/svg+xml," +
            encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="28"><text x="8" y="19">Send</text></svg>',
            ),
    },
    render: (args) => <ImageInput {...args} />,
} satisfies Meta<typeof ImageInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Send" }));
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};
export const Unavailable: Story = {
    args: { "aria-disabled": true, onClick: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const action = canvas.getByRole("button", { name: "Send" });
        action.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(action);
        await expect(action).toHaveFocus();
        await expect(args.onClick).not.toHaveBeenCalled();
    },
};
