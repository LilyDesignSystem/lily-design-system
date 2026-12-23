<script lang="ts">
  const intro: string = "<h1>Floating Panel</h1>\n\n<p>A floating panel is a container that overlays page content, typically used for tooltips, popovers, dropdown menus, or contextual UI. It renders conditionally based on an <code>open</code> prop, making it suitable for toggle-based visibility patterns. The component is headless, so consumers are responsible for positioning the panel relative to a trigger element using their own CSS.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Chat widget floating above page content:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; (chatOpen = !chatOpen)}&gt;Chat&lt;/button&gt;\n&lt;FloatingPanel open={chatOpen} label=\"Live chat\"&gt;\n  &lt;h3&gt;Support chat&lt;/h3&gt;\n  &lt;div class=\"messages\"&gt;...&lt;/div&gt;\n  &lt;input type=\"text\" placeholder=\"Type a message...\" /&gt;\n&lt;/FloatingPanel&gt;</code></pre>\n\n<p>Help panel triggered by a button:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FloatingPanel open={showHelp} label=\"Help\"&gt;\n  &lt;h3&gt;Need assistance?&lt;/h3&gt;\n  &lt;p&gt;Contact support at help@example.com&lt;/p&gt;\n&lt;/FloatingPanel&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>open</code>: boolean (default: <code>false</code>) -- whether the panel is visible</li>\n<li><code>label</code>: string (required) -- accessible name for the panel region via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- panel content to render inside</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Consumers should implement focus management and Escape-to-close behavior as needed for their use case.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"region\"</code> -- identifies the panel as a landmark region</li>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the region</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a panel that floats above page content, such as a chat widget or help panel.</li>\n<li>Use for tooltips, popovers, dropdown menus, or contextual UI that overlays page content.</li>\n<li>Use when content should be conditionally visible based on a toggle or trigger interaction.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for modal overlays that block interaction with the rest of the page -- use Dialog instead.</li>\n<li>Do not use for slide-in panels -- use Drawer or Sheet instead.</li>\n<li>Do not use for persistent content that should always be visible -- use Panel or Card instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> and <code>aria-label</code> that conditionally renders based on the <code>open</code> prop. The consumer provides all visual styling including positioning, shadows, borders, and z-index layering.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.floating-panel</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>floating-panel</code></li>\n<li>Verify role=\"region\"` -- identifies the panel as a landmark region</li>\n<li>Verify aria-label=\"...\"` -- provides an accessible name for the region</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure the floating panel has sufficient contrast and shadow to distinguish it from underlying content. Consider adding an arrow or caret pointing to the trigger element.</li>\n<li><strong>Developers</strong>: Implement focus management and Escape-to-close behavior in your consumer code. Use CSS absolute/fixed positioning relative to the trigger element.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> only when the <code>open</code> prop is true</li>\n<li>Uses conditional rendering (fully removed from DOM when closed)</li>\n<li>Accepts a <code>children</code> slot for panel content</li>\n<li>Provides <code>aria-label</code> for accessible naming of the panel region</li>\n<li>Spreads <code>restProps</code> for consumer customization (e.g., positioning attributes)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>panel</code> — a generic content panel with optional heading</li>\n<li><code>popover</code> — a floating content box anchored to a trigger element</li>\n<li><code>drawer</code> — a panel that slides in from the edge of the screen</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Practices - Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"floating-panel\"><p>Floating panel content</p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport FloatingPanel from \"lily-design-system-svelte-headless/components/FloatingPanel/FloatingPanel.svelte\";\n\n<FloatingPanel>\n  <!-- content -->\n</FloatingPanel>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FloatingPanel from \"./FloatingPanel.svelte\";\n  const id = $props.id();\n  let open = $state(false);\n  let trigger: HTMLButtonElement;\n  function close() {\n    open = false;\n    trigger.focus();\n  }\n<\/script>\n\n<button\n  type=\"button\"\n  bind:this={trigger}\n  aria-controls={id}\n  aria-expanded={open}\n  onclick={() => (open = !open)}>Filters</button\n>\n<FloatingPanel\n  {id}\n  bind:open\n  label=\"Filters\"\n>\n  <label><input type=\"checkbox\" /> Available now</label>\n  <button\n    type=\"button\"\n    onclick={close}>Done</button\n  >\n</FloatingPanel>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Floating Panel — Lily Design System</title>
  <meta name="description" content="A floating panel is a container that overlays page content, typically used for tooltips, popovers, dropdown menus, or contextual UI. It renders conditionally based on an open prop, making it suitab..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/floating-panel/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: floating-panel</li>
      <li>PascalCase: FloatingPanel</li>
      <li>Description: a panel that floats above page content</li>
      <li>Purpose: Floats content over the page, such as a popover or a dropdown panel.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .floating-panel</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="region"</code> -- identifies the panel as a landmark region</li>
      <li><code>aria-label="..."</code> -- provides an accessible name for the region</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>open</code>: boolean (default: <code>false</code>) -- whether the panel is visible</li>
      <li><code>label</code>: string (required) -- accessible name for the panel region via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- panel content to render inside</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
