import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState } from "react";
import { expect } from "storybook/test";
import Button from "./Button";
import Tag from "./Tag";
import TagInputDiv, { type TagInputDivProps } from "./TagInputDiv";

function Topics({ value = "", ...args }: TagInputDivProps) {
    const [draft, setDraft] = useState(value);
    const [topics, setTopics] = useState<string[]>([]);
    const fieldId = useId();
    return (
        <>
            <label htmlFor={fieldId}>{args.label}</label>
            <p id={fieldId + "-hint"}>
                {args.disabled || args.inputAttributes?.readOnly
                    ? "Editing is unavailable."
                    : "Separate topics with commas. Press Enter to add them."}
                {args.onAdd && " Use up to 12 characters per topic."}
            </p>
            <TagInputDiv
                {...args}
                value={draft}
                inputAttributes={{
                    id: fieldId,
                    "aria-describedby": fieldId + "-hint",
                    ...args.inputAttributes,
                }}
                onChange={setDraft}
                onAdd={(topic) => {
                    if (args.onAdd?.(topic) === false) return false;
                    setTopics((current) =>
                        current.includes(topic) ? current : [...current, topic],
                    );
                }}
            >
                {topics.map((topic) => (
                    <Tag
                        key={topic}
                        label="topic"
                    >
                        {topic}{" "}
                        <Button
                            label={`Remove ${topic}`}
                            onClick={(event) => {
                                event.currentTarget.ownerDocument.getElementById(fieldId)?.focus();
                                setTopics((current) => current.filter((item) => item !== topic));
                            }}
                        >
                            Remove
                        </Button>
                    </Tag>
                ))}
            </TagInputDiv>
        </>
    );
}

const meta = {
    title: "Headless/TagInputDiv",
    component: TagInputDiv,
    tags: ["autodocs"],
    args: { label: "Add a topic", parse: (text: string) => text.split(",") },
    render: (args) => <Topics {...args} />,
} satisfies Meta<typeof TagInputDiv>;

export default meta;
type Story = StoryObj<typeof TagInputDiv>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Add a topic" });
        await userEvent.type(field, "Design, Research{Enter}");
        await expect(field).toHaveValue("");
        await userEvent.click(canvas.getByRole("button", { name: "Remove Design" }));
        await expect(field).toHaveFocus();
        await expect(canvas.getByRole("button", { name: "Remove Research" })).toBeVisible();
    },
};

export const RejectedDraft: Story = {
    args: { onAdd: (topic) => topic.length <= 12 },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.type(field, "Design, Product research{Enter}");
        await expect(field).toHaveValue("Product research");
        await expect(canvas.getByRole("button", { name: "Remove Design" })).toBeVisible();
    },
};

export const ReadOnly: Story = {
    args: { value: "Research", inputAttributes: { readOnly: true } },
    play: async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.click(field);
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("Research");
        await expect(canvas.queryByRole("button")).toBeNull();
    },
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    },
};

export const DisabledFieldset: Story = {
    render: (args) => (
        <fieldset disabled>
            <legend>Topics</legend>
            <Topics {...args} />
        </fieldset>
    ),
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    },
};
