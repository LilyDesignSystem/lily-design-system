import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<fieldset class="range-fieldset" x-data="lilyRangeFieldset()">\n  <legend class="range-fieldset-legend"></legend>\n  <input class="range-fieldset-minimum" type="range" aria-label="" min="0" max="100" step="1" value="20" x-ref="minimum" x-bind="minimum">\n  <input class="range-fieldset-maximum" type="range" aria-label="" min="0" max="100" step="1" value="80" x-ref="maximum" x-bind="maximum">\n</fieldset>';

const meta = {
    title: "Headless/Range Fieldset",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
