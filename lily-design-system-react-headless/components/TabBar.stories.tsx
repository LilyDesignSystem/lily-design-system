import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState } from "react";
import { expect } from "storybook/test";
import TabBar, { type TabBarProps } from "./TabBar";
import TabBarButton from "./TabBarButton";
import TabPanel from "./TabPanel";

function Settings({ label, ...props }: TabBarProps) {
    const prefix = useId();
    const [active, setActive] = useState(0);
    const sections = ["Account", "Notifications", "Privacy"];
    return (
        <>
            <TabBar
                {...props}
                label={label}
            >
                {sections.map((section, i) => (
                    <TabBarButton
                        key={section}
                        id={prefix + "-tab-" + i}
                        controls={prefix + "-panel-" + i}
                        selected={active === i}
                        onClick={() => setActive(i)}
                    >
                        {section}
                    </TabBarButton>
                ))}
            </TabBar>
            {sections.map((section, i) => (
                <TabPanel
                    key={section}
                    label={section}
                    id={prefix + "-panel-" + i}
                    labelledBy={prefix + "-tab-" + i}
                    selected={active === i}
                >
                    {section} preferences
                </TabPanel>
            ))}
        </>
    );
}

const meta = {
    title: "Headless/TabBar",
    component: TabBar,
    tags: ["autodocs"],
    args: { label: "Settings", children: null },
    render: (args) => <Settings {...args} />,
} satisfies Meta<typeof TabBar>;

export default meta;
type Story = StoryObj<typeof TabBar>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("tab", { name: "Account" }).focus();
        await userEvent.keyboard("{End}");
        await expect(canvas.getByRole("tab", { name: "Privacy" })).toHaveFocus();
        await expect(canvas.getByRole("tabpanel", { name: "Account" })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("tabpanel", { name: "Privacy" })).toBeVisible();
    },
};

export const Vertical: Story = {
    args: { "aria-orientation": "vertical" },
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("tab", { name: "Account" }).focus();
        await userEvent.keyboard("{ArrowDown} ");
        await expect(canvas.getByRole("tab", { name: "Notifications" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
    },
};
