import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState } from "react";
import { expect } from "storybook/test";
import TabBar from "./TabBar";
import TabBarButton, { type TabBarButtonProps } from "./TabBarButton";
import TabPanel from "./TabPanel";

function DraftForm(args: TabBarButtonProps) {
    const id = useId();
    const [preview, setPreview] = useState(false);
    const [saved, setSaved] = useState(false);
    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                setSaved(true);
            }}
        >
            <TabBar label="Draft">
                <TabBarButton
                    selected={!preview}
                    controls={id}
                    onClick={() => setPreview(false)}
                >
                    Edit
                </TabBarButton>
                <TabBarButton
                    {...args}
                    selected={preview}
                    onClick={() => setPreview(true)}
                />
            </TabBar>
            <TabPanel
                id={id}
                label="Edit"
                selected={!preview}
            >
                Draft text
            </TabPanel>
            <TabPanel
                id={args.controls}
                label="Preview"
                selected={preview}
            >
                Article preview
            </TabPanel>
            <output>{saved ? "Saved" : "Unsaved"}</output>
        </form>
    );
}

const meta = {
    title: "Headless/TabBarButton",
    component: TabBarButton,
    tags: ["autodocs"],
    args: { controls: "draft-preview", children: "Preview" },
    render: (args) => <DraftForm {...args} />,
} satisfies Meta<typeof TabBarButton>;

export default meta;
type Story = StoryObj<typeof TabBarButton>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("tab", { name: "Preview" }));
        await expect(canvas.getByRole("tabpanel", { name: "Preview" })).toBeVisible();
        await expect(canvas.getByRole("status")).toHaveTextContent("Unsaved");
    },
};

export const Disabled: Story = {
    args: { disabled: true, controls: "preview-unavailable" },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("tab", { name: "Preview" })).toBeDisabled();
    },
};
