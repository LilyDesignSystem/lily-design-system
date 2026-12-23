import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState } from "react";
import { expect } from "storybook/test";
import Field, { type FieldProps } from "./Field";

function ContactField(args: FieldProps) {
    const note = useId();
    const [corrected, setCorrected] = useState(false);
    return (
        <>
            <Field
                {...args}
                error={corrected ? undefined : args.error}
            >
                {({ id }) => (
                    <input
                        id={id}
                        aria-describedby={note}
                        onChange={(event) => setCorrected(!!event.currentTarget.value.trim())}
                    />
                )}
            </Field>
            <p id={note}>You can change this later.</p>
        </>
    );
}

const meta = {
    title: "Headless/Field",
    component: Field,
    tags: ["autodocs"],
    args: {
        label: "Display name",
        description: "Shown on your profile.",
        children: null,
    },
    render: (args) => <ContactField {...args} />,
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Display name" });
        await userEvent.click(canvas.getByText("Display name"));
        await expect(input).toHaveFocus();
        await expect(input).toHaveAccessibleDescription(
            "Shown on your profile. You can change this later.",
        );
    },
};

export const CorrectAnError: Story = {
    args: { error: "Enter a name.", errorPrefix: "Error:" },
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Display name" });
        await expect(input).toHaveAttribute("aria-invalid", "true");
        await expect(input).toHaveAccessibleDescription(
            "Shown on your profile. Error: Enter a name. You can change this later.",
        );
        await userEvent.type(input, "Sam");
        await expect(input).not.toHaveAttribute("aria-invalid");
        await expect(input).toHaveAccessibleDescription(
            "Shown on your profile. You can change this later.",
        );
    },
};
