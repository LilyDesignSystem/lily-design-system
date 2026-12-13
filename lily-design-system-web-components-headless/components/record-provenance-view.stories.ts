import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./record-provenance-view.js";
import { h } from "../stories/render.js";

const meta: Meta = {
    title: "Healthcare/RecordProvenanceView",
    render: (args) => h("lily-record-provenance-view", args as Record<string, string | boolean>),
    args: {
        label: "Record provenance",
        sync: "current",
        "sync-label": "Up to date",
        "author-label": "Recorded by Dr Amara Okafor",
        recorded: "2026-12-01T10:30",
        "recorded-label": "1 December 2026, 10:30",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
