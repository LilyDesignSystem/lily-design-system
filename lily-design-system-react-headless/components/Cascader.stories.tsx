import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import Cascader from "./Cascader";

const meta = {
    title: "Headless/Cascader",
    component: Cascader,
    tags: ["autodocs"],
    args: {
        label: "City",
        placeholder: "Choose a city",
        children: (
            <ul
                role="tree"
                aria-label="Cities by country"
            >
                <li
                    role="treeitem"
                    aria-label="Japan"
                    aria-expanded="false"
                    data-value="JP"
                >
                    Japan
                    <ul role="group">
                        <li
                            role="treeitem"
                            aria-disabled="true"
                        >
                            Kyoto
                        </li>
                        <li
                            role="treeitem"
                            data-value="Tokyo"
                        >
                            Tokyo
                        </li>
                    </ul>
                </li>
                <li
                    role="treeitem"
                    aria-label="Mexico"
                    aria-expanded="false"
                    data-value="MX"
                >
                    Mexico
                    <ul role="group">
                        <li role="treeitem">Puebla</li>
                    </ul>
                </li>
            </ul>
        ),
    },
    render: (args) => <Cascader {...args} />,
} satisfies Meta<typeof Cascader>;

export default meta;
type Story = StoryObj<typeof Cascader>;

export const Default: Story = {
    args: { onSelect: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const trigger = canvas.getByRole("combobox", { name: "City" });
        await userEvent.click(trigger);
        await userEvent.keyboard("{ArrowRight}{ArrowRight}");
        await expect(canvas.getByRole("treeitem", { name: "Tokyo" })).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(args.onSelect).toHaveBeenCalledWith({
            value: "Tokyo",
            path: ["JP", "Tokyo"],
            selected: ["Tokyo"],
        });
        await expect(trigger).toHaveFocus();
    },
};

export const SiblingBranches: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("combobox"));
        const japan = canvas.getByRole("treeitem", { name: "Japan" });
        const mexico = canvas.getByRole("treeitem", { name: "Mexico" });
        await userEvent.click(japan);
        await expect(japan).toHaveAttribute("aria-expanded", "true");
        await userEvent.click(mexico);
        await expect(japan).toHaveAttribute("aria-expanded", "false");
        await expect(mexico).toHaveAttribute("aria-expanded", "true");
    },
};

export const Disabled: Story = {
    args: { disabled: true, expanded: true },
    play: async ({ canvas }) => {
        const field = canvas.getByRole("combobox");
        await expect(field).toBeDisabled();
        await expect(field).toHaveAttribute("aria-expanded", "false");
    },
};

export const WithGuidance: Story = {
    args: { label: undefined, "aria-label": "City", "aria-describedby": "Cascader-hint" },
    render: (args) => (
        <>
            <p id="Cascader-hint">Choose a country and then a city.</p>
            <Cascader {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("City", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Choose a country and then a city.");
    },
};
