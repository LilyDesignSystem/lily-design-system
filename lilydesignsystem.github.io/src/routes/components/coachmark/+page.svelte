<script lang="ts">
  const intro: string = "<h1>Coachmark</h1>\n\n<p>A coachmark is an anchored popover that spotlights and explains a single feature, typically used in onboarding, feature discovery, or guided tours.</p>\n\n<p>Use it sparingly and at most one at a time, paired with a visual anchor on the feature being highlighted. A coachmark teaches; it should not block the user from continuing their task.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Coachmark\n  open={open}\n  title=\"Try the new filter\"\n  description=\"Filter by status to find items faster.\"\n  dismissLabel=\"Dismiss\"\n  onDismiss={handleDismiss}\n/&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>open</code>: boolean (default <code>false</code>) -- whether the coachmark is visible</li>\n<li><code>title</code>: string (<strong>required</strong>) -- heading text</li>\n<li><code>description</code>: string (optional) -- body text</li>\n<li><code>dismissLabel</code>: string (<strong>required</strong>) -- accessible label for the dismiss button</li>\n<li><code>onDismiss</code> / <code>ondismiss</code>: callback (optional) -- dismiss click handler</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab / Shift+Tab: Move focus into and out of the coachmark</li>\n<li>Enter / Space: Activate the dismiss button when focused</li>\n<li>Escape: (Consumer-provided) call <code>onDismiss</code> to close the coachmark</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"dialog\"</code> on the container</li>\n<li><code>aria-modal=\"false\"</code> (non-blocking; does not trap focus or hide background)</li>\n<li><code>aria-labelledby</code> references the title id</li>\n<li><code>aria-describedby</code> references the description id (only when description is provided)</li>\n<li><code>hidden</code> attribute reflects <code>!open</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for onboarding a single new feature</li>\n<li>Use for guided tours that highlight one element at a time</li>\n<li>Use when the dismissal is non-blocking and the user can continue working</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for blocking confirmations — use <code>Dialog</code> or <code>AlertDialog</code></li>\n<li>Do not stack multiple coachmarks at once — sequence them</li>\n<li>Do not use for help that should be persistently available — use <code>ContextualHelp</code> or <code>Tooltip</code></li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;div role=\"dialog\" aria-modal=\"false\"&gt;</code> with title/description ids and an always-rendered dismiss button. Anchor positioning, fade/scale animations, and visual treatment are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>coachmark</code> class. Sub-elements expose <code>coachmark-title</code>, <code>coachmark-description</code>, and <code>coachmark-dismiss</code> classes for selective styling. Provide a clear focus indicator on the dismiss button.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> and class <code>coachmark</code></li>\n<li>Verify <code>aria-modal=\"false\"</code></li>\n<li>Verify the title is rendered inside <code>&lt;h2 class=\"coachmark-title\"&gt;</code> and linked via <code>aria-labelledby</code></li>\n<li>Verify the description, when provided, is rendered and linked via <code>aria-describedby</code></li>\n<li>Verify the description and <code>aria-describedby</code> are absent when no description is provided</li>\n<li>Verify <code>hidden</code> is set when <code>open</code> is <code>false</code></li>\n<li>Verify the dismiss button has <code>aria-label={dismissLabel}</code> and fires <code>onDismiss</code> on click</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Anchor the coachmark visually to the feature; do not obscure other actions.</li>\n<li><strong>Developers</strong>: Persist the dismissed state in user preferences so the coachmark does not reappear.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> and <code>aria-modal=\"false\"</code> (non-blocking)</li>\n<li><code>title</code> is rendered in an <code>&lt;h2 class=\"coachmark-title\"&gt;</code> and linked via <code>aria-labelledby</code></li>\n<li><code>description</code>, when provided, is rendered in a <code>&lt;p class=\"coachmark-description\"&gt;</code> and linked via <code>aria-describedby</code></li>\n<li>The dismiss button always renders and uses <code>dismissLabel</code> as <code>aria-label</code></li>\n<li>The whole coachmark is hidden via the <code>hidden</code> attribute when <code>open</code> is <code>false</code></li>\n<li>IDs for the title and description are generated stably via <code>useId</code>, <code>crypto.randomUUID</code>, or a Math.random helper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>popover</code> — a floating content box anchored to a trigger element</li>\n<li><code>tooltip</code> — a small popup showing descriptive text on hover or focus</li>\n<li><code>tour</code> — a tour guide, such as for sightseeing, or pathways, or demonstrations, etc.</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</li>\n<li>Adobe Spectrum Coachmark: https://spectrum.adobe.com/page/coach-mark/</li>\n<li>WCAG 1.4.13 Content on Hover or Focus: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"coachmark\" aria-label=\"an anchored popover that spotlights and explains a single feature\">Coachmark</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Coachmark from \"lily-design-system-svelte-headless/components/Coachmark/Coachmark.svelte\";\n\n<Coachmark>\n  <!-- content -->\n</Coachmark>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Coachmark from \"./Coachmark.svelte\";\n\n  let open = $state(true);\n<\/script>\n\n<Coachmark\n  {open}\n  title=\"New dashboard\"\n  description=\"See your activity at a glance.\"\n  dismissLabel=\"Dismiss\"\n  onDismiss={() => (open = false)}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Coachmark — Lily Design System</title>
  <meta name="description" content="A coachmark is an anchored popover that spotlights and explains a single feature, typically used in onboarding, feature discovery, or guided tours." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/coachmark/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: coachmark</li>
      <li>PascalCase: Coachmark</li>
      <li>Description: an anchored popover that spotlights and explains a single feature</li>
      <li>Purpose: Points at one feature and explains it, for onboarding or a newly added control. Show it once; do not use it for permanent help.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt; with role="dialog"</li>
      <li>CSS class: .coachmark</li>
      <li>Interactive: yes (dismiss button)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="dialog"</code> on the container</li>
      <li><code>aria-modal="false"</code> (non-blocking)</li>
      <li><code>aria-labelledby</code> referencing the title id</li>
      <li><code>aria-describedby</code> referencing the description id, only when description is provided</li>
      <li><code>popover="manual"</code> shown while <code>open</code>; <code>hidden</code> where the Popover API is missing</li>
      <li>Dismiss button has <code>aria-label</code> via <code>dismissLabel</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab / Shift+Tab: Move focus into and out of the coachmark</li>
      <li>Enter / Space: Activate the dismiss button when focused</li>
      <li>Escape: (Consumer-provided) dismiss the coachmark</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>open</code>: boolean (default false)</li>
      <li><code>title</code>: string (REQUIRED)</li>
      <li><code>description</code>: string (optional)</li>
      <li><code>dismissLabel</code>: string (REQUIRED)</li>
      <li><code>onDismiss</code> / <code>ondismiss</code>: callback (optional)</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
      <li>Closing (fixed): the component never closes itself: the dismiss button calls <code>onDismiss</code>, and the consumer sets <code>open</code>. Escape is not handled.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
