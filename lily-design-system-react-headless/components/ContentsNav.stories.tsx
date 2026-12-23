import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import ContentsNav from "./ContentsNav";

const meta = {
    title: "Headless/ContentsNav",
    component: ContentsNav,
    tags: ["autodocs"],
} satisfies Meta<typeof ContentsNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "On this page",
        spy: true,
        current: "location",
        children: (
            <ol>
                <li>
                    <a href="#guide-intro">Introduction</a>
                </li>
            </ol>
        ),
    },
    render: (args) => (
        <>
            <ContentsNav {...args} />
            <h2 id="guide-intro">Introduction</h2>
            <p>Choose a section to read.</p>
        </>
    ),
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("navigation", { name: "On this page" })).toBeTruthy();
        await waitFor(() =>
            expect(canvas.getByRole("link", { name: "Introduction" })).toHaveAttribute(
                "aria-current",
                "location",
            ),
        );
    },
};
