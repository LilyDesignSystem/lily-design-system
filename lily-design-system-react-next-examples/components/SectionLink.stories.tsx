import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import SectionLink from "./SectionLink";

const meta = {
    title: "Headless/SectionLink",
    component: SectionLink,
    tags: ["autodocs"],
    args: { href: "#fees", label: "Fees for library services", children: "Fees" },
    render: (args) => (
        <>
            <SectionLink {...args} />
            <h2 id="fees">Fees for library services</h2>
        </>
    ),
} satisfies Meta<typeof SectionLink>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const link = canvas.getByRole("link", { name: "Fees for library services" });
        await expect(link).toHaveAttribute("href", "#" + canvas.getByRole("heading").id);
    },
};
