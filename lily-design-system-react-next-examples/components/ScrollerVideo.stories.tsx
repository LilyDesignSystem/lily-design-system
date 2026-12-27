import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import ScrollerVideo from "./ScrollerVideo";

const meta = {
    title: "Headless/ScrollerVideo",
    component: ScrollerVideo,
    tags: ["autodocs"],
    args: {
        src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/8a/Big_Buck_Bunny_alt.webm/Big_Buck_Bunny_alt.webm.360p.webm",
        label: "Animation timeline",
        preload: "none",
        "aria-roledescription": "scrollable video",
        alt: "A rabbit explores a meadow.",
        children: (
            <>
                <section>The rabbit wakes up.</section>
                <section>The rabbit explores the meadow.</section>
            </>
        ),
    },
    render: (args) => <ScrollerVideo {...args} />,
} satisfies Meta<typeof ScrollerVideo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const timeline = canvas.getByRole("group", { name: "Animation timeline" });
        await expect(canvas.getByRole("img", { name: "A rabbit explores a meadow." })).toBeTruthy();
        await expect(canvas.getByRole("img")).toHaveAttribute(
            "aria-roledescription",
            "scrollable video",
        );
        await expect(timeline.querySelector("video")).toHaveAttribute("preload", "none");
        await expect(timeline.querySelector("video")).toHaveProperty("muted", true);
        await expect(timeline.querySelector("video")).toHaveProperty("playsInline", true);
    },
};
