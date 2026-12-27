<script lang="ts">
  const intro: string = "<h1>Article Layout</h1>\n\n<p>A top-level article wrapper that sets CSS custom properties for content column widths. ArticleLayout provides a semantic <code>&lt;article&gt;</code> element that establishes a system of named column widths for descendant ContentBlock components.</p>\n\n<p>This headless component uses an <code>&lt;article&gt;</code> element with an optional <code>aria-label</code> to create a semantic article region.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ArticleLayout&gt;\n  &lt;Headline&gt;...&lt;/Headline&gt;\n  &lt;ContentBlock&gt;...&lt;/ContentBlock&gt;\n&lt;/ArticleLayout&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ArticleLayout label=\"Annual report 2026\"&gt;\n  &lt;ContentBlock width=\"narrow\"&gt;\n    &lt;h1&gt;Annual Report&lt;/h1&gt;\n    &lt;p&gt;Key findings from the year.&lt;/p&gt;\n  &lt;/ContentBlock&gt;\n  &lt;ContentBlock width=\"wide\"&gt;\n    &lt;img src=\"chart.png\" alt=\"Revenue growth chart\" /&gt;\n  &lt;/ContentBlock&gt;\n&lt;/ArticleLayout&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (optional) -- accessible label for the article</li>\n<li><code>children</code>: slot (required) -- article content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- children handle their own keyboard interactions</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>article</code> role from <code>&lt;article&gt;</code> element</li>\n<li>Optional <code>aria-label</code> -- describes the article for screen readers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as the top-level wrapper for long-form article or editorial content pages</li>\n<li>Use when you need a system of named column widths for varied content widths</li>\n<li>Use when building scrollytelling or data-driven article layouts</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for application layouts -- use GrailLayout instead</li>\n<li>Do not use for simple page wrappers that do not need column width management</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides an <code>&lt;article&gt;</code> element with CSS custom properties for column widths, with zero visual styling. The consumer is responsible for all CSS including background, padding, typography, and responsive behavior.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with an <code>.article-layout</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;article&gt;</code> element with class <code>article-layout</code></li>\n<li>Verify <code>aria-label</code> is applied when provided</li>\n<li>Verify CSS custom properties are set on the element</li>\n<li>Verify child content slots are rendered correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Plan content at multiple column widths. Use narrower widths for reading text and wider widths for data visualizations and images.</li>\n<li><strong>Developers</strong>: Override default column widths by setting CSS custom properties on the ArticleLayout element. Pair with ContentBlock components for width management.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;article&gt;</code> element for semantic article content</li>\n<li>Sets CSS custom properties for column widths (--content-width-narrower: 330px, --content-width-narrow: 510px, --content-width-normal: 660px, --content-width-wide: 930px, --content-width-wider: 1200px)</li>\n<li>Consumer overrides column widths by setting custom properties</li>\n<li>Inspired by Reuters Graphics Article component</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>container</code> — a generic block-level content container</li>\n<li><code>grail-layout</code> — a responsive web design structure with header, left aside, center main, right aside, footer</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Reuters Graphics Article component</li>\n<li>WAI-ARIA article role</li>\n<li>Documentation: index.md</li>\n<li>CSS class: .article-layout in css-style-sheet-template.css</li>\n<li>HTML headless: lily-design-system-html-headless/components/article-layout.html</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"article-layout\" aria-label=\"a top-level article wrapper that sets CSS custom properties for content column widths\">ArticleLayout</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ArticleLayout from \"lily-design-system-svelte-headless/components/ArticleLayout/ArticleLayout.svelte\";\n\n<ArticleLayout>\n  <!-- content -->\n</ArticleLayout>\n";
  const usageCode: string = "<ArticleLayout>\n  <Headline>...</Headline>\n  <ContentBlock>...</ContentBlock>\n</ArticleLayout>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Article Layout — Lily Design System</title>
  <meta name="description" content="A top-level article wrapper that sets CSS custom properties for content column widths. ArticleLayout provides a semantic &lt;article&gt; element that establishes a system of named column widths for desce..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/article-layout/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: article-layout</li>
      <li>PascalCase: ArticleLayout</li>
      <li>Description: a top-level article wrapper that sets CSS custom properties for content column widths</li>
      <li>Purpose: Sets the column widths for an article, so text, wide figures and full-bleed media line up.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;article&gt;</li>
      <li>CSS class: .article-layout</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>article</code> role from <code>&lt;article&gt;</code> element</li>
      <li>Optional <code>aria-label</code> -- describes the article for screen readers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- children handle their own keyboard interactions</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible label for the article</li>
      <li><code>children</code>: slot (required) -- article content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/article-layout/accessibility-statement.html">Accessibility statement page</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
