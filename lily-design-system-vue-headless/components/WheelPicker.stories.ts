import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import WheelPicker from "./WheelPicker.vue";

const meta = {
    title: "Headless/WheelPicker",
    component: WheelPicker,
    tags: ["autodocs"],
} satisfies Meta<typeof WheelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Month",
        name: "month",
        modelValue: "2",
        options: [
            { value: "1", label: "January" },
            { value: "2", label: "February" },
            { value: "3", label: "March" },
        ],
    },
    render: (args) => ({
        components: { WheelPicker },
        setup: () => ({ args }),
        template: `<form aria-label="Preferences">
            <WheelPicker v-bind="args" />
            <button type="reset">Reset</button>
        </form>`,
    }),
    play: async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const list = canvas.getByRole("listbox", { name: "Month" });
        await userEvent.click(list);
        await userEvent.keyboard("{End}");
        await expect(new FormData(form).get("month")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("option", { selected: true })).toHaveTextContent("February"),
        );
        await expect(new FormData(form).get("month")).toBe("2");
    },
};
