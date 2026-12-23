import { expect } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import HiddenInput from "./HiddenInput";

const meta = {
    title: "Headless/HiddenInput",
    component: HiddenInput,
    tags: ["autodocs"],
    args: { name: "edition", value: "3" },
    render: (args) => (
        <form
            aria-label="Save draft"
            onSubmit={(event) => event.preventDefault()}
        >
            <HiddenInput {...args} />
            <button type="submit">Save draft</button>
        </form>
    ),
} satisfies Meta<typeof HiddenInput>;

export default meta;
type Story = StoryObj<typeof HiddenInput>;

export const Default: Story = {
    play: async ({ canvas }) => {
        const form = canvas.getByRole("form", { name: "Save draft" }) as HTMLFormElement;
        await expect(new FormData(form).get("edition")).toBe("3");
        await expect(canvas.queryByRole("textbox")).toBeNull();
    },
};
