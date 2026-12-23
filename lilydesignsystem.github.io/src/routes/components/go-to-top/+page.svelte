<script lang="ts">
  const intro: string = "<h1>GoToTop</h1>\n\n<p>A link that returns users to the top of a long page. Typically rendered as a fixed or sticky element near the bottom-right of the viewport on long-scrolling pages.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GoToTop label=\"Back to top\" href=\"#top\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>href</code></td><td><code>string</code></td><td><code>#top</code></td><td>Anchor target on the current page</td></tr>\n<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Visible link text. Required.</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;a&gt;</code> element</td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: moves focus onto the link</li>\n<li>Enter: activates the link, scrolling focus to the target</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Native anchor accessibility — the visible text plus the destination provide the accessible name</li>\n<li>Consumers may override the accessible name with <code>aria-label</code> when the visible text is decorative</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Long content pages where users need a quick way to return to the page top</li>\n<li>Article and guidance pages where the header is far above the fold</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Pages that fit within a single viewport — a back-to-top control adds visual noise without value</li>\n<li>Use <code>BackLink</code> to navigate back to a parent or previous page (different intent)</li>\n<li>Use <code>GoToPreviousSection</code> / <code>GoToNextSection</code> for adjacent-section navigation</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML (<code>&lt;a href=\"#…\"&gt;</code>) with no styling. Consumers position and style the link (often as a fixed/sticky button-like control), and may layer smooth-scroll behaviour with JavaScript.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.go-to-top</code> as the root class. No default styles are included — consumers handle positioning, appearance, and any animation.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>back-link</code> — navigate to a parent or previous page</li>\n<li><code>go-to-previous-section</code> / <code>go-to-next-section</code> — adjacent-section navigation within a page</li>\n<li><code>skip-link</code> — keyboard-only \"skip to main content\" link</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a\">MDN anchor element</a></li>\n<li><a href=\"https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/\">WAI-ARIA Authoring Practices: landmarks</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders an <code>&lt;a&gt;</code> linking to an in-page anchor (default <code>#top</code>)</li>\n<li>Native anchor behaviour means the link works with no JavaScript and respects <code>prefers-reduced-motion</code> automatically</li>\n<li>Consumers may add smooth-scroll JavaScript on top without breaking the keyboard / no-JS fallback</li>\n<li>Visible text is required so screen readers announce a meaningful destination; consumers may override with <code>aria-label</code> for icon-only variants</li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"go-to-top\" aria-label=\"a link that returns users to the top of a long page\">GoToTop</div>";
  const svelteSource: string = "// In your Svelte component:\nimport GoToTop from \"lily-design-system-svelte-headless/components/GoToTop/GoToTop.svelte\";\n\n<GoToTop>\n  <!-- content -->\n</GoToTop>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GoToTop from \"./GoToTop.svelte\";\n<\/script>\n\n<h2\n  id=\"top\"\n  tabindex=\"-1\"\n>\n  Library guide\n</h2>\n<p>End of the guide</p>\n<GoToTop label=\"Back to top\">Back to top</GoToTop>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>GoToTop — Lily Design System</title>
  <meta name="description" content="A link that returns users to the top of a long page. Typically rendered as a fixed or sticky element near the bottom-right of the viewport on long-scrolling pages." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/go-to-top/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: go-to-top</li>
      <li>PascalCase: GoToTop</li>
      <li>Description: a link that returns users to the top of a long page</li>
      <li>Purpose: Returns to the top of a long page in one step.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .go-to-top</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> on the native anchor names the link; it must contain the visible text</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab moves focus onto the link</li>
      <li>Enter activates the link and scrolls to the target (native browser behaviour)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (default: "#top") -- anchor target on the current page</li>
      <li><code>label</code>: string (required) -- accessible name on <code>aria-label</code>; it replaces the link text as the name, so it must contain that text (WCAG 2.5.3)</li>
      <li><code>...restProps</code>: HTML attributes spread onto the root <code>&lt;a&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
