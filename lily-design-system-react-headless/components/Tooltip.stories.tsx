import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId } from "react";
import { expect } from "storybook/test";
import Button from "./Button";
import Tooltip, { type TooltipProps } from "./Tooltip";

function SaveDraft(args: TooltipProps) {
    const buttonId = useId();
    const descriptionId = useId();
    return (
        <>
            <Button
                id={buttonId}
                aria-describedby={descriptionId}
            >
                Save draft
            </Button>
            <Tooltip
                id={descriptionId}
                triggerId={buttonId}
                {...args}
            />
        </>
    );
}

const meta = {
    title: "Headless/Tooltip",
    component: Tooltip,
    tags: ["autodocs"],
    args: { label: "Only you can see this draft." },
    render: (args) => <SaveDraft {...args} />,
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Save draft" });
        await userEvent.hover(button);
        await expect(await canvas.findByRole("tooltip")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await expect(canvas.queryByRole("tooltip")).toBeNull();
    },
};

export const Controlled: Story = {
    args: { triggerId: undefined, visible: true },
};
