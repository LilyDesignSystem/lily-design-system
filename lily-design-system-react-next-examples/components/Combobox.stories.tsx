import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import Combobox from "./Combobox";

const meta = {
    title: "Headless/Combobox",
    component: Combobox,
    tags: ["autodocs"],
    args: {
        label: "City",
        name: "city",
        children: (
            <>
                <div
                    role="option"
                    aria-selected="false"
                    data-value="LIS"
                >
                    Lisbon
                </div>
                <div
                    role="option"
                    aria-selected="false"
                    aria-disabled="true"
                >
                    London
                </div>
                <div
                    role="option"
                    aria-selected="false"
                    data-value="LYS"
                >
                    Lyon
                </div>
            </>
        ),
    },
    render: (args) => (
        <form>
            <Combobox {...args} />
            <button type="reset">Reset</button>
        </form>
    ),
} satisfies Meta<typeof Combobox>;
export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
    args: { onSelect: fn(), onSelectedChange: fn() },
    play: async ({ canvas, userEvent, args }) => {
        const field = canvas.getByRole("combobox", { name: "City" });
        await userEvent.type(field, "L{ArrowDown}{ArrowDown}");
        await expect(canvas.getByRole("option", { name: "Lyon", selected: true })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("LYS");
        await expect(args.onSelect).toHaveBeenCalledWith("LYS");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await userEvent.type(field, "a");
        await expect(args.onSelectedChange).toHaveBeenLastCalledWith("");
        await expect(field).toHaveValue("LYSa");
    },
};

export const NoMatches: Story = {
    args: { children: null, resultCount: 0, noResultsLabel: "No matching cities", statusDelay: 50 },
    play: async ({ canvas, userEvent }) => {
        await userEvent.type(canvas.getByRole("combobox"), "Q");
        await expect(await canvas.findByText("No matching cities")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await expect(canvas.getByRole("status")).toBeEmptyDOMElement();
    },
};

export const WithGuidance: Story = {
    args: { label: undefined, "aria-label": "City", "aria-describedby": "Combobox-hint" },
    render: (args) => (
        <>
            <p id="Combobox-hint">Enter part of a city name.</p>
            <Combobox {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("City", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Enter part of a city name.");
    },
};
