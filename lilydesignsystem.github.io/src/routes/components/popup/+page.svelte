<script lang="ts">
  const intro: string = "<h1>Popup</h1>\n\n<p>A popup is a UI component that temporarily appears over the main content to convey information, prompt user actions, or display additional options without navigating away from the current screen. The Popup component provides a headless conditional dialog overlay that renders its content only when the <code>open</code> state is true, using proper dialog semantics for assistive technology.</p>\n\n<p>The component is similar to Popover but is designed as a general-purpose overlay dialog. It uses two-way binding on the <code>open</code> prop, so parent components can control visibility. The consumer provides trigger elements, open/close logic, and all content.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Quick action overlay:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; showPopup = !showPopup}&gt;Sort results&lt;/button&gt;\n&lt;Popup label=\"Sort options\" open={showPopup}&gt;\n  &lt;button onclick={() =&gt; { sortBy('date'); showPopup = false; }}&gt;Date&lt;/button&gt;\n  &lt;button onclick={() =&gt; { sortBy('name'); showPopup = false; }}&gt;Name&lt;/button&gt;\n  &lt;button onclick={() =&gt; { sortBy('relevance'); showPopup = false; }}&gt;Relevance&lt;/button&gt;\n&lt;/Popup&gt;</code></pre>\n\n<p>Inline editing overlay:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; showEdit = true}&gt;Edit note&lt;/button&gt;\n&lt;Popup label=\"Edit note\" open={showEdit}&gt;\n  &lt;textarea&gt;{noteText}&lt;/textarea&gt;\n  &lt;button onclick={() =&gt; { saveNote(); showEdit = false; }}&gt;Save&lt;/button&gt;\n  &lt;button onclick={() =&gt; showEdit = false}&gt;Cancel&lt;/button&gt;\n&lt;/Popup&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the popup dialog via <code>aria-label</code></li>\n<li><code>open</code>: boolean (default: false, bindable) -- controls whether the popup is visible; supports two-way binding</li>\n<li><code>children</code>: slot (required) -- the popup content rendered inside the dialog</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: Consumer should implement closing the popup by setting <code>open</code> to false</li>\n<li>Tab: Should trap focus within the popup when open (consumer responsibility)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"dialog\"</code> -- identifies the popup as a dialog overlay for assistive technology</li>\n<li><code>aria-label=\"...\"</code> -- provides the accessible name for the dialog</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for temporary overlay content that appears above the page, such as dropdown panels, contextual options, or quick action forms.</li>\n<li>Use when the overlay does not require focus trapping or a modal backdrop -- it should allow background interaction.</li>\n<li>Use when a lightweight overlay is more appropriate than a full Dialog, such as for filter panels or inline editing.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for modal interactions requiring focus trapping -- use Dialog or AlertDialog instead.</li>\n<li>Do not use for hover-triggered content -- use HoverCard or Tooltip instead.</li>\n<li>Do not use for persistent side panels -- use Drawer or Sheet instead.</li>\n<li>Do not use for permanent content sections -- use Panel or Card instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The Popup headless component provides a conditionally rendered <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> and <code>aria-label</code> for accessible naming. It manages open/close visibility via two-way binding. The consumer provides all visual styling, positioning, trigger elements, and focus trap logic.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.popup</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>popup</code></li>\n<li>Verify role=\"dialog\"` -- identifies the popup as a dialog overlay for assistive technology</li>\n<li>Verify aria-label=\"...\"` -- provides the accessible name for the dialog</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Give popups a clear visual elevation (shadow or border) and ensure they do not cover critical page actions the user may need to reach.</li>\n<li><strong>Developers</strong>: Implement Escape key handling to close the popup, and return focus to the trigger element when the popup closes.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Conditionally renders a <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> only when <code>open</code> is true</li>\n<li>Supports two-way binding on the <code>open</code> prop</li>\n<li>The <code>label</code> prop is required and provides the dialog's accessible name via <code>aria-label</code></li>\n<li>Rest props are spread onto the <code>&lt;div&gt;</code> element</li>\n<li>The consumer must provide their own trigger element and manage open/close behavior</li>\n<li>Content is provided via the <code>children</code> slot</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>popover</code> — a floating content box anchored to a trigger element</li>\n<li><code>tooltip</code> — a small popup showing descriptive text on hover or focus</li>\n<li><code>drawer</code> — a panel that slides in from the edge of the screen</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog/</li>\n<li>WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"popup\" role=\"dialog\" aria-label=\"Details\"><p>Popup content</p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Popup from \"lily-design-system-svelte-headless/components/Popup/Popup.svelte\";\n\n<Popup>\n  <!-- content -->\n</Popup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Popup from \"./Popup.svelte\";\n\n  let open = $state(false);\n<\/script>\n\n<button\n  type=\"button\"\n  onclick={() => (open = true)}>Delete</button\n>\n<Popup\n  label=\"Confirm deletion\"\n  bind:open\n>\n  <p>Are you sure you want to proceed?</p>\n  <button\n    type=\"button\"\n    onclick={() => (open = false)}>Yes</button\n  >\n  <button\n    type=\"button\"\n    onclick={() => (open = false)}>No</button\n  >\n</Popup>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Popup — Lily Design System</title>
  <meta name="description" content="A popup is a UI component that temporarily appears over the main content to convey information, prompt user actions, or display additional options without navigating away from the current screen. T..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/popup/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: popup</li>
      <li>PascalCase: Popup</li>
      <li>Description: a temporary overlay that appears above page content</li>
      <li>Purpose: Shows brief information or a prompt over the page for a moment.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .popup</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="dialog"</code> -- identifies the popup as a dialog overlay for assistive technology</li>
      <li><code>aria-label="..."</code> -- provides the accessible name for the dialog</li>
      <li>The trigger (consumer's) should carry <code>aria-haspopup="dialog"</code> and <code>aria-controls</code>; the browser exposes a <code>popovertarget</code> trigger's expanded state</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter / Space on the trigger: the browser toggles the popup (command / popovertarget)</li>
      <li>Escape: the browser closes it (Popover API); <code>open</code> becomes false</li>
      <li>Tab: not trapped -- a popover is non-modal</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the popup dialog via <code>aria-label</code></li>
      <li><code>open</code>: boolean (default: false, bindable) -- whether the popup is shown; follows the browser's toggles</li>
      <li><code>id</code>: string (rest prop) -- lets a trigger name it with <code>commandfor</code> / <code>popovertarget</code></li>
      <li><code>children</code>: slot (required) -- the popup content</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>
      <li>Closing (fixed): Escape and a click outside close it (<code>popover="auto"</code>).</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
