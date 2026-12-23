import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import SectionList from "./SectionList";
import SectionLink from "./SectionLink";

const meta = {
    title: "Headless/SectionList",
    component: SectionList,
    tags: ["autodocs"],
    args: {
        label: "Topics",
        children: (
            <>
                <li>
                    <SectionLink href="#hours">Hours</SectionLink>
                </li>
                <li>
                    <SectionLink href="#fees">Fees</SectionLink>
                </li>
            </>
        ),
    },
    render: (args) => <SectionList {...args} />,
} satisfies Meta<typeof SectionList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("list", { name: "Topics" })).toContainElement(
            canvas.getByRole("link", { name: "Fees" }),
        );
    },
};
