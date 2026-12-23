import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import CharacterCounter from "./CharacterCounter";

const meta = {
    title: "Headless/CharacterCounter",
    component: CharacterCounter,
    tags: ["autodocs"],
    args: { label: "Summary length", count: 76, max: 100, threshold: 75 },
    render: (args) => <CharacterCounter {...args} />,
} satisfies Meta<typeof CharacterCounter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("status", { name: "Summary length" })).toHaveTextContent(
            "76 / 100",
        );
    },
};

export const BelowThreshold: Story = {
    args: { count: 74, announceDelay: 0 },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("status").textContent).toBe("");
        await expect(canvas.getByText("74 / 100")).toBeVisible();
    },
};
