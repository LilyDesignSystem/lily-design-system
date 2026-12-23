import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/angular";
import { Combobox } from "./Combobox";

const meta: Meta<Combobox> = {
    title: "Headless/Combobox",
    component: Combobox,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<Combobox>;

export const Default: Story = {
    args: { label: "Fruit", name: "fruit", value: "Apple", selectedValue: "apple" },

    render: (args) => ({
        props: args,
        template: `
            <form aria-label="Preferences">
                <lily-combobox [label]="label" [name]="name" [value]="value" [selectedValue]="selectedValue"><div role="option" data-value="apple">Apple</div>
                    <div role="option" data-value="pear">Pear</div></lily-combobox>
                <button type="reset">Reset</button>
            </form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" }) as HTMLFormElement;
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
