<script lang="ts">
  const intro: string = "<h1>SliderButton</h1>\n\n<p>A slider button is a button with a slider mechanism that the user needs to slide to confirm an action. This pattern prevents accidental activation and is used for destructive or irreversible actions that require deliberate confirmation.</p>\n\n<p>This headless component uses a <code>&lt;button&gt;</code> element with an internal slider track, requiring the user to drag a thumb across the full track to activate the button.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Slide to confirm account deletion:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SliderButton label=\"Slide to delete account\" onconfirm={handleDeleteAccount}&gt;\n  Slide to delete account\n&lt;/SliderButton&gt;</code></pre>\n\n<p>Slide to confirm payment:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SliderButton label=\"Slide to send payment\" onconfirm={handleSendPayment}&gt;\n  Slide to send $500.00\n&lt;/SliderButton&gt;</code></pre>\n\n<p>Disabled slider button while processing:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SliderButton label=\"Slide to confirm\" onconfirm={handleConfirm} disabled={isProcessing}&gt;\n  Slide to confirm\n&lt;/SliderButton&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label describing the confirmation action</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the slider button is disabled</li>\n<li><code>onconfirm</code>: callback (optional) -- handler called when slider completes</li>\n<li><code>children</code>: slot -- button label content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the slider button</li>\n<li>Arrow Right: Move slider toward completion</li>\n<li>Arrow Left: Move slider toward start</li>\n<li>Enter: Activate immediately (accessibility fallback)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>button</code> role from <code>&lt;button&gt;</code> element</li>\n<li><code>aria-label</code> -- describes the confirmation action</li>\n<li><code>aria-valuenow</code> -- current slider position percentage</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a slide-to-confirm interaction where users must drag to confirm an irreversible action.</li>\n<li>Use for destructive actions such as deleting an account, sending a payment, or initiating a transfer.</li>\n<li>Use when accidental clicks need to be prevented and a standard confirmation dialog is not sufficient.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for value selection -- use Slider or RangeInput instead.</li>\n<li>Do not use for simple confirmations -- use AlertDialog instead.</li>\n<li>Do not use for routine, easily reversible actions -- use a standard Button instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;button&gt;</code> element with slider mechanics and ARIA value tracking, with zero visual styling. The consumer is responsible for all CSS including track appearance, thumb styling, progress fill, and completion animation.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.slider-button</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> element with class <code>slider-button</code></li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify slider interaction triggers onconfirm at completion</li>\n<li>Verify slider resets when released before completion</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Make the slider track and thumb clearly visible. Provide visual feedback as the slider progresses. Show a completion animation on success.</li>\n<li><strong>Developers</strong>: Always provide a keyboard fallback (Enter key) for accessibility. Reset the slider state after confirmation or cancellation.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;button&gt;</code> element for semantic button behavior</li>\n<li>Internal slider track requires drag-to-confirm interaction</li>\n<li><code>aria-label</code> describes the action to confirm</li>\n<li><code>aria-valuenow</code> tracks the slider position (0 to 100)</li>\n<li>Activates the button action only when slider reaches 100%</li>\n<li>Resets slider position if released before completion</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>button</code> — a generic clickable button element</li>\n<li><code>slider</code> — a draggable control for selecting a value along a track</li>\n<li><code>submit-input</code> — a button input that submits a form &lt;input type=\"submit\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button\">MDN button element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<button class=\"slider-button\">Slide to confirm</button>";
  const svelteSource: string = "// In your Svelte component:\nimport SliderButton from \"lily-design-system-svelte-headless/components/SliderButton/SliderButton.svelte\";\n\n<SliderButton>SliderButton</SliderButton>\n";
  const usageCode: string = "<SliderButton\n  label=\"Slide to delete account\"\n  onconfirm=\"{handleDeleteAccount}\"\n>\n  Slide to delete account\n</SliderButton>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>SliderButton — Lily Design System</title>
  <meta name="description" content="A slider button is a button with a slider mechanism that the user needs to slide to confirm an action. This pattern prevents accidental activation and is used for destructive or irreversible action..." />
</svelte:head>

<article class="component-page component-page-intro prose" style="max-width: 64rem; margin: 0 auto; padding: 0.5rem 1rem 1rem;">
  {@html intro}
</article>

<!-- BEGIN auto-generated component example -->
<section class="component-example" aria-labelledby="example-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="example-heading">Example</h2>
  <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html demoHtml}</div>
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show demo markup</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{demoHtml}</code></pre>
  </details>
  {#each variants as variant (variant.title)}
    <h3 style="margin-top: 1.5rem;">{variant.title}</h3>
    <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html variant.html}</div>
    <details style="margin-top: 0.5rem;">
      <summary style="cursor: pointer; font-weight: 600;">Show markup</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{variant.html}</code></pre>
    </details>
  {/each}
  {#if usageCode}
    <details style="margin-top: 1.5rem;" open>
      <summary style="cursor: pointer; font-weight: 600;">Usage example</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{usageCode}</code></pre>
    </details>
  {/if}
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show Svelte source</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{svelteSource}</code></pre>
  </details>
</section>
<!-- END auto-generated component example -->

{#if usage}
<article class="component-page component-page-usage prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html usage}
</article>
{/if}

<article class="component-page prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html rest}
</article>

<!-- BEGIN generated: canonical contract (bin/generate-api-docs) -->
<section class="component-contract prose" aria-labelledby="contract-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="contract-heading">Canonical contract</h2>
  <p>
    Generated from this component's
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/slider-button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: slider-button</li>
      <li>PascalCase: SliderButton</li>
      <li>Description: a button with a slider that the user needs to slide to confirm</li>
      <li>Purpose: Confirms an action by sliding, to avoid accidental taps.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .slider-button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="slider"</code> on the <code>&lt;button&gt;</code></li>
      <li><code>aria-label</code> -- describes the confirmation action</li>
      <li><code>aria-valuenow</code> -- current slider position percentage</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the slider button</li>
      <li>Arrow Right: Move slider toward completion</li>
      <li>Arrow Left: Move slider toward start</li>
      <li>Right-to-left (the computed <code>direction</code>): Arrow Left and Arrow Right swap</li>
      <li>Enter: Activate immediately (accessibility fallback)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label describing the confirmation action</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the slider button is disabled</li>
      <li><code>onconfirm</code>: callback (optional) -- handler called when slider completes</li>
      <li><code>children</code>: slot -- button label content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
