import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Combobox from "./Combobox.vue";

const meta = {
    title: "Headless/Combobox",
    component: Combobox,
    tags: ["autodocs"],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: { label: "Fruit", name: "fruit", modelValue: "Apple", selected: "apple" },
    render: (args) => ({
        components: { Combobox },
        setup: () => ({ args }),
        template: `<form aria-label="Preferences">
            <Combobox v-bind="args"><div role="option" aria-selected="false" data-value="apple">Apple</div><div role="option" aria-selected="false" data-value="pear">Pear</div></Combobox>
            <button type="reset">Reset</button>
        </form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const input = canvas.getByRole("combobox", { name: "Fruit" });
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowDown}{End}{Enter}");
        await expect(new FormData(form).get("fruit")).toBe("pear");
        await userEvent.type(input, "s");
        await expect(new FormData(form).get("fruit")).toBe("");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(new FormData(form).get("fruit")).toBe("apple"));
        await expect(input).toHaveValue("Apple");
        await expect(input).toHaveAttribute("aria-expanded", "false");
    },
};
