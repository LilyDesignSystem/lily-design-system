import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import AccordionListItem from "./AccordionListItem";
import AccordionList from "./AccordionList";

const meta = {
    title: "Headless/AccordionListItem",
    component: AccordionListItem,
    tags: ["autodocs"],
    args: {
        children: (
            <>
                <summary>Delivery</summary>
                <p>Allow two days.</p>
            </>
        ),
    },
    render: (args) => (
        <AccordionList label="Orders">
            <AccordionListItem {...args} />
        </AccordionList>
    ),
} satisfies Meta<typeof AccordionListItem>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Delivery");
        await userEvent.click(summary);
        await expect(summary.closest("details")).toHaveAttribute("open");
        await userEvent.click(summary);
        await expect(summary.closest("details")).not.toHaveAttribute("open");
    },
};
