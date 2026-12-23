import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NestNav from "./NestNav";
import NestList from "./NestList";
import NestButton from "./NestButton";
import NestListItem from "./NestListItem";
import NestBackButton from "./NestBackButton";

const meta = {
    title: "Headless/NestNav",
    component: NestNav,
    tags: ["autodocs"],
} satisfies Meta<typeof NestNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Services",
        children: (
            <NestList>
                <NestListItem>
                    <a href="#urgent">Urgent care</a>
                </NestListItem>
                <NestListItem value="appointments">
                    <NestButton>Appointments</NestButton>
                    <NestList label="Appointments">
                        <NestListItem>
                            <NestBackButton>All services</NestBackButton>
                        </NestListItem>
                        <NestListItem>
                            <a href="#book">Book a visit</a>
                        </NestListItem>
                    </NestList>
                </NestListItem>
            </NestList>
        ),
    },
    play: async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Appointments" });
        await userEvent.click(button);
        await expect(button).toHaveAttribute(
            "aria-controls",
            canvas.getByRole("list", { name: "Appointments" }).id,
        );
        const back = canvas.getByRole("button", { name: "All services" });
        await expect(back).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveFocus();
        await expect(button).toHaveAttribute("aria-expanded", "false");
    },
};
