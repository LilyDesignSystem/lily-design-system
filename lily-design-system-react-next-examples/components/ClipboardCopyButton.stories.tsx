import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import ClipboardCopyButton, { type ClipboardCopyButtonProps } from "./ClipboardCopyButton";

const reference = "REF-2048";

function CopyReference(args: ClipboardCopyButtonProps) {
    const [fallback, setFallback] = useState<HTMLElement | null>(null);
    const [message, setMessage] = useState("");
    return (
        <>
            <code ref={setFallback}>{args.text}</code>{" "}
            <ClipboardCopyButton
                {...args}
                fallback={fallback}
                onSuccess={() => {
                    setMessage("Reference copied.");
                    args.onSuccess?.();
                }}
                onError={(error) => {
                    setMessage("Reference selected. Copy it manually.");
                    args.onError?.(error);
                }}
            />
            <p role="status">{message}</p>
        </>
    );
}

const meta = {
    title: "Headless/ClipboardCopyButton",
    component: ClipboardCopyButton,
    tags: ["autodocs"],
    args: { label: "Copy reference", children: "Copy reference", text: reference },
    render: (args) => <CopyReference {...args} />,
} satisfies Meta<typeof ClipboardCopyButton>;

export default meta;
type Story = StoryObj<typeof ClipboardCopyButton>;

// Leave real clipboard writes to the person trying the button.
export const Default: Story = {};

export const ManualCopy: Story = {
    args: {
        copy: () => {
            throw new Error("Copy unavailable");
        },
        onClick: fn(),
        onError: fn(),
        onSuccess: fn(),
    },
    play: async ({ args, canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Copy reference" });
        await userEvent.click(button);
        await expect(canvas.getByRole("status")).toHaveTextContent("Copy it manually.");
        await expect(button.ownerDocument.getSelection()?.toString()).toBe(reference);
        await expect(args.onClick).toHaveBeenCalledOnce();
        await expect(args.onError).toHaveBeenCalledOnce();
        await expect(args.onSuccess).not.toHaveBeenCalled();
    },
};
