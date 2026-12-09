import type { Meta, StoryObj } from "@storybook/html-vite";

// The markup only; the snippet's script wires the buttons.
const html = `<section class="cookie-banner" aria-label="Cookies on Example Service">
  <div class="cookie-banner-question">
    <h2>Cookies on Example Service</h2>
    <p>We'd like to use analytics cookies to improve this service.</p>
    <div class="cookie-banner-actions">
      <button type="button" class="cookie-banner-accept">Accept additional cookies</button>
      <button type="button" class="cookie-banner-reject">Reject additional cookies</button>
    </div>
  </div>
</section>`;

const meta = {
    title: "Headless/CookieBanner",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
