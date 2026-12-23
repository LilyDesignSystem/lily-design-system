import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import VideoPlayer from "./VideoPlayer";

const meta = {
    title: "Headless/VideoPlayer",
    component: VideoPlayer,
    tags: ["autodocs"],
    args: {
        src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/8a/Big_Buck_Bunny_alt.webm/Big_Buck_Bunny_alt.webm.360p.webm",
        label: "Animation preview",
        muted: true,
        autoplay: true,
        caption: "Big Buck Bunny preview",
    },
    render: (args) => <VideoPlayer {...args} />,
} satisfies Meta<typeof VideoPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const player = canvas.getByRole("figure", { name: "Animation preview" });
        const video = player.querySelector("video");
        await expect(video).toHaveAttribute("controls");
        await expect(video).not.toHaveAttribute("autoplay");
        await expect(player).toHaveTextContent("Big Buck Bunny preview");
    },
};
