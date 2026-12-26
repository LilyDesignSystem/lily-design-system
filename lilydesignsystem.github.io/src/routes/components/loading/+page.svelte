<script lang="ts">
  const intro: string = "<h1>Loading</h1>\n\n<p>A loading indicator communicates that content or an action is being processed, using text, an image, or an animation. Loading indicators help users understand that the system is working and they should wait.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with <code>role=\"status\"</code> and <code>aria-live=\"polite\"</code> to announce loading state changes to screen readers.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Page-level loading overlay:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Loading label=\"Loading dashboard\"&gt;\n  &lt;span&gt;Loading dashboard...&lt;/span&gt;\n&lt;/Loading&gt;</code></pre>\n\n<p>Section loading with a spinner and descriptive text:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Loading label=\"Uploading file\"&gt;\n  &lt;ProgressSpinner label=\"Uploading\" /&gt;\n  &lt;span&gt;Uploading report.pdf...&lt;/span&gt;\n&lt;/Loading&gt;</code></pre>\n\n<p>Simple text-only loading indicator:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Loading label=\"Fetching results\"&gt;Fetching results...&lt;/Loading&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (default: \"Loading\") -- accessible label for the loading state</li>\n<li><code>children</code>: slot (optional) -- loading indicator content (text, spinner, etc.)</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- loading indicators are informational, not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"status\"</code> -- creates an ARIA live region for loading announcements</li>\n<li><code>aria-live=\"polite\"</code> -- announces changes without interrupting current speech</li>\n<li><code>aria-label</code> -- describes the loading state</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use Loading as a page-level or section-level indicator when content is being fetched, computed, or processed.</li>\n<li>Use Loading to provide feedback during asynchronous operations such as API calls or route transitions.</li>\n<li>Use Loading when the loading indicator needs to contain text, images, or animations as children.</li>\n<li>Use Loading to wrap a ProgressSpinner with additional context text for larger content areas.</li>\n<li>Use Loading for full-page overlays while initial data is being retrieved.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use Loading for inline spinners next to a button or field -- use ProgressSpinner instead.</li>\n<li>Do not use Loading for content placeholders that match the layout shape -- use Skeleton instead.</li>\n<li>Do not use Loading for instant operations that complete without noticeable delay.</li>\n<li>Do not use Loading when a progress percentage is available -- use Progress or ProgressCircle instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides <code>role=\"status\"</code> with <code>aria-live=\"polite\"</code> for accessible loading announcements, with zero visual styling. The consumer is responsible for all CSS including spinner animation, text styling, overlay, positioning, and size.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.loading</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>loading</code></li>\n<li>Verify <code>role=\"status\"</code> is present</li>\n<li>Verify <code>aria-live=\"polite\"</code> is present</li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide clear visual feedback that something is happening. Use consistent loading indicators across the application. Consider skeleton screens for content-heavy pages.</li>\n<li><strong>Developers</strong>: Use <code>aria-live=\"polite\"</code> to avoid interrupting screen reader users. Update the <code>label</code> prop to reflect the current loading context.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with <code>role=\"status\"</code> for screen reader announcements</li>\n<li><code>aria-live=\"polite\"</code> announces loading state changes without interrupting</li>\n<li><code>aria-label</code> provides a text description of the loading state</li>\n<li>Content is provided through child elements (text, spinner, animation)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>skeleton</code> — a placeholder loading animation for content</li>\n<li><code>progress-spinner</code> — an indeterminate spinning progress indicator</li>\n<li><code>progress</code> — a horizontal progress bar showing completion</li>\n<li><code>beach-ball</code> — a decorative animated beach ball element</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div\">MDN div element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"loading\" aria-label=\"Loading\" role=\"status\">Loading...</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Loading from \"lily-design-system-svelte-headless/components/Loading/Loading.svelte\";\n\n<Loading>\n  <!-- content -->\n</Loading>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Loading from \"./Loading.svelte\";\n  let pending = $state(true);\n<\/script>\n\n<Loading atomic>{pending ? \"Loading projects\" : \"Projects loaded\"}</Loading><button\n  type=\"button\"\n  onclick={() => (pending = false)}\n  disabled={!pending}>Finish loading</button\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Loading — Lily Design System</title>
  <meta name="description" content="A loading indicator communicates that content or an action is being processed, using text, an image, or an animation. Loading indicators help users understand that the system is working and they sh..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/loading/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: loading</li>
      <li>PascalCase: Loading</li>
      <li>Description: a loading indicator, such as text, or image, or animation</li>
      <li>Purpose: Tells the user that something is on its way and they should wait, announced politely to a screen reader.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .loading</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="status"</code> -- creates an ARIA live region for loading announcements</li>
      <li><code>aria-live="polite"</code> -- announces changes without interrupting current speech</li>
      <li><code>aria-label</code> -- describes the loading state</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- loading indicators are informational, not interactive</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- the accessible name of the region; it has no default, and it does not replace the text inside</li>
      <li><code>live</code>: <code>"polite"</code> | <code>"assertive"</code> | <code>"off"</code> (default: <code>"polite"</code>) -- the live region's <code>aria-live</code>: <code>"assertive"</code> interrupts the screen reader, for a message the user must hear at once; <code>"off"</code> announces nothing</li>
      <li><code>atomic</code>: boolean (optional) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed; left out by default</li>
      <li><code>children</code>: slot (optional) -- loading indicator content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html">Dialog: content that loads after it opens</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
