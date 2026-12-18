<script lang="ts">
  const intro: string = "<h1>Sonner</h1>\n\n<p>A sonner is a component that serves as a toast notification region, providing a designated area where brief, non-intrusive messages appear to inform users of events, confirmations, or status updates. Commonly used for success confirmations, error alerts, progress updates, and system messages, the sonner displays transient notifications that appear and automatically dismiss after a short duration without requiring user interaction.</p>\n\n<p>Unlike modal dialogs that interrupt workflow, toast notifications communicate feedback passively while allowing users to continue their current task. This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code>, <code>aria-live=\"polite\"</code>, and an accessible label, ensuring that screen readers announce new notifications without interrupting the current output.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Sonner label=\"Notifications\"&gt;\n  &lt;Toast label=\"Success\"&gt;Patient record saved successfully.&lt;/Toast&gt;\n&lt;/Sonner&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Sonner label=\"System notifications\"&gt;\n  &lt;Toast label=\"Saved\"&gt;Changes saved.&lt;/Toast&gt;\n  &lt;Toast label=\"Synced\"&gt;Data synchronised with server.&lt;/Toast&gt;\n  &lt;Toast label=\"Warning\" urgent&gt;Session expires in 2 minutes.&lt;/Toast&gt;\n&lt;/Sonner&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name identifying the notification area, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the toast notification content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement keyboard interactions for dismissing notifications (e.g., Escape key) or navigating between stacked toasts as appropriate.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"region\"</code> -- defines the notification area as a named landmark section</li>\n<li><code>aria-label={label}</code> -- provides an accessible name identifying the notification area</li>\n<li><code>aria-live=\"polite\"</code> -- ensures new content is announced after the screen reader finishes its current output</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as a toast notification manager to queue and display multiple toast messages.</li>\n<li>Use when your application needs stacked toast management with a designated notification region.</li>\n<li>Use to provide a single <code>aria-live</code> region that announces new Toast children to screen readers.</li>\n<li>Use for success confirmations, error alerts, progress updates, and system messages.</li>\n<li>Use one Sonner per page, positioned consistently (e.g., bottom-right).</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for a single standalone toast -- use Toast directly without a Sonner wrapper.</li>\n<li>Do not use for persistent notifications -- use Banner instead.</li>\n<li>Do not use for critical messages requiring acknowledgment -- use AlertDialog instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code>, <code>aria-live=\"polite\"</code>, and <code>aria-label</code> to create an accessible notification landmark. It provides the live region semantics so screen readers announce new content. The consumer provides all visual styling, positioning, stacking, and animation for the notification area.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.sonner</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>sonner</code></li>\n<li>Verify role=\"region\"` -- defines the notification area as a named landmark section</li>\n<li>Verify aria-label={label}` -- provides an accessible name identifying the notification area</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the notification region in a consistent screen corner (typically bottom-right or top-right). Limit visible toasts to 3-5 at a time to avoid overwhelming users.</li>\n<li><strong>Developers</strong>: Manage toast lifecycle (auto-dismiss timers, manual dismiss) in the consumer. Ensure new toasts are appended as children so the <code>aria-live</code> region announces them.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> to define a named landmark for the notification area</li>\n<li>Uses <code>aria-live=\"polite\"</code> so new notifications are announced after the screen reader finishes current output</li>\n<li>Consumer provides individual toast notification elements as children</li>\n<li>Consumer manages toast lifecycle (appearance, auto-dismiss, manual dismiss)</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the container</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Sonner serves as the container region that manages Toast notification components. Place individual Toast elements as children inside the Sonner region. The Sonner provides the live region semantics while each Toast provides the individual notification content and dismiss behavior.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>toast</code> — a brief auto-dismissing notification message</li>\n<li><code>notification</code> — a brief message about an event or update</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Live Regions: https://www.w3.org/TR/wai-aria-1.2/#aria-live</li>\n<li>WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"sonner\" aria-live=\"polite\"><div class=\"toast\" role=\"status\">Toast message</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Sonner from \"lily-design-system-svelte-headless/components/Sonner/Sonner.svelte\";\n\n<Sonner>\n  <!-- content -->\n</Sonner>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Sonner from \"./Sonner.svelte\";\n<\/script>\n\n<Sonner label=\"Notifications\">\n  <div role=\"status\">File saved successfully.</div>\n</Sonner>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Sonner — Lily Design System</title>
  <meta name="description" content="A sonner is a component that serves as a toast notification region, providing a designated area where brief, non-intrusive messages appear to inform users of events, confirmations, or status update..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/sonner/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: sonner</li>
      <li>PascalCase: Sonner</li>
      <li>Description: a toast notification manager</li>
      <li>Purpose: Provides the region where short toast messages appear.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .sonner</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="region"</code> -- defines the notification area as a named landmark section</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name identifying the notification area</li>
      <li><code>aria-live="polite"</code> -- ensures new content is announced after the screen reader finishes its current output</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name identifying the notification area, applied via <code>aria-label</code></li>
      <li><code>live</code>: <code>"polite"</code> | <code>"assertive"</code> | <code>"off"</code> (default: <code>"polite"</code>) -- the live region's <code>aria-live</code>: <code>"assertive"</code> interrupts the screen reader, for a message the user must hear at once; <code>"off"</code> announces nothing</li>
      <li><code>atomic</code>: boolean (optional) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed; left out by default</li>
      <li><code>children</code>: slot (required) -- the toast notification content</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/toast/dismissible-with-a-timer.html">Toast: a confirmation that goes by itself, and a warning that stays</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
