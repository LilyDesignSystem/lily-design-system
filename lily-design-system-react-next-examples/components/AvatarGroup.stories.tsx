import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import AvatarGroup from "./AvatarGroup";
import Avatar from "./Avatar";

const meta = {
    title: "Headless/AvatarGroup",
    component: AvatarGroup,
    tags: ["autodocs"],
    args: {
        label: "Reviewers",
        overflowLabel: "and two more",
        children: (
            <>
                <Avatar alt="Alex Lee">AL</Avatar>
                <Avatar alt="Casey Park">CP</Avatar>
            </>
        ),
    },
    render: (args) => <AvatarGroup {...args} />,
} satisfies Meta<typeof AvatarGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("group", { name: "Reviewers" });
        await expect(group).toContainElement(canvas.getByRole("img", { name: "Casey Park" }));
        await expect(group).toHaveTextContent("and two more");
    },
};
