import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import MentionsInput from "./MentionsInput";

const meta = {
    title: "Headless/MentionsInput",
    component: MentionsInput,
    tags: ["autodocs"],
    args: {
        label: "Comment",
        children: (
            <ul
                role="listbox"
                aria-label="Contributors"
            >
                <li
                    role="option"
                    aria-disabled="true"
                    aria-selected="false"
                >
                    Unavailable
                </li>
                <li
                    role="option"
                    data-value="ada"
                    aria-selected="false"
                >
                    Ada
                </li>
                <li
                    role="option"
                    data-value="grace"
                    aria-selected="false"
                >
                    Grace
                </li>
            </ul>
        ),
    },
    render: (args) => <MentionsInput {...args} />,
} satisfies Meta<typeof MentionsInput>;

export default meta;
type Story = StoryObj<typeof MentionsInput>;

export const Default: Story = {
    args: { onQuery: fn(), onSelect: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Comment" });
        await userEvent.type(field, "Thanks @a{ArrowDown}");
        await expect(args.onQuery).toHaveBeenLastCalledWith("a");
        await expect(field).toHaveFocus();
        await expect(field).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Ada" }).id,
        );
        await userEvent.keyboard("{Enter}");
        await expect(args.onSelect).toHaveBeenCalledWith("ada");
        await expect(field).toHaveValue("Thanks @ada ");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
    },
};

export const CustomTrigger: Story = {
    args: { triggerChar: "#" },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox");
        await userEvent.type(field, "#");
        await userEvent.click(canvas.getByRole("option", { name: "Grace" }));
        await expect(field).toHaveValue("#grace ");
        await expect(field).toHaveFocus();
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
    args: { label: undefined, "aria-label": "Comment", "aria-describedby": "MentionsInput-hint" },
    render: (args) => (
        <>
            <p id="MentionsInput-hint">Type @ to mention a person.</p>
            <MentionsInput {...args} />
        </>
    ),
    play: async ({ canvas }) => {
        const field = canvas.getByLabelText("Comment", {
            selector: "input, textarea, select, [role=combobox]",
        });
        await expect(field).toHaveAccessibleDescription("Type @ to mention a person.");
    },
};
