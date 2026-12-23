import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import SectionNav from "./SectionNav";
import SectionList from "./SectionList";
import SectionLink from "./SectionLink";

const meta = {
    title: "Headless/SectionNav",
    component: SectionNav,
    tags: ["autodocs"],
    args: {
        label: "Your account",
        children: (
            <SectionList>
                <li>
                    <SectionLink href="#loans">Loans</SectionLink>
                </li>
                <li>
                    <SectionLink href="#holds">Holds</SectionLink>
                </li>
            </SectionList>
        ),
    },
    render: (args) => <SectionNav {...args} />,
} satisfies Meta<typeof SectionNav>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const nav = canvas.getByRole("navigation", { name: "Your account" });
        await expect(nav).toContainElement(canvas.getByRole("link", { name: "Loans" }));
    },
};
