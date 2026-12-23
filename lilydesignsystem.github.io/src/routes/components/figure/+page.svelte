<script lang="ts">
  const intro: string = "<h1>Figure</h1>\n\n<p>A figure is a component used to visually represent data through graphical formats such as bar figures, line figures, pie figures, area figures, and scatter plots. Commonly used in dashboards, reports, analytics tools, and data-driven applications, figures transform raw numbers into visual patterns that make trends, comparisons, and distributions easier to understand at a glance.</p>\n\n<p>This headless component renders a <code>&lt;figure&gt;</code> element with <code>role=\"img\"</code> and an accessible label. The consumer provides their preferred visualization content (SVG, canvas, or a figureing library) as children. The figure element provides semantic grouping for the figure content.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Figure with an SVG chart:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Figure label=\"Monthly revenue for 2024\"&gt;\n  &lt;svg&gt;&lt;!-- bar chart SVG here --&gt;&lt;/svg&gt;\n&lt;/Figure&gt;</code></pre>\n\n<p>Figure with a canvas visualization:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Figure label=\"User growth trend\"&gt;\n  &lt;canvas&gt;&lt;!-- canvas chart here --&gt;&lt;/canvas&gt;\n&lt;/Figure&gt;</code></pre>\n\n<p>Figure with an image and a visible caption:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Figure label=\"System architecture diagram\"&gt;\n  &lt;Image src=\"architecture.png\" alt=\"System architecture showing frontend, API, and database layers\" /&gt;\n  &lt;Caption&gt;Figure 1: High-level system architecture for the patient portal.&lt;/Caption&gt;\n&lt;/Figure&gt;</code></pre>\n\n<p>Figure with a code example:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Figure label=\"Example HTML form structure\"&gt;\n  &lt;CodeBlock language=\"html\"&gt;\n    &amp;lt;form&amp;gt;\n      &amp;lt;label for=\"name\"&amp;gt;Name&amp;lt;/label&amp;gt;\n      &amp;lt;input type=\"text\" id=\"name\" /&amp;gt;\n    &amp;lt;/form&amp;gt;\n  &lt;/CodeBlock&gt;\n  &lt;Caption&gt;Figure 2: Basic form with a labelled text input.&lt;/Caption&gt;\n&lt;/Figure&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing what the figure represents, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the figure visualization content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container for data visualization.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- identifies the figure as a graphical image to assistive technologies</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing the figure content</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to wrap self-contained graphical content such as charts, diagrams, illustrations, or data visualizations with an accessible label.</li>\n<li>Use when the graphical content needs semantic grouping and a descriptive name for screen readers.</li>\n<li>Use when the content can be referenced from the main flow, such as \"see Figure 1\".</li>\n<li>Use with a Caption child element when a visible caption is needed alongside the figure.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for decorative images without captions -- use Image alone instead.</li>\n<li>Do not use for inline images that are part of the text flow -- use Image instead.</li>\n<li>Do not use for tabular data -- use DataTable instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;figure&gt;</code> element with <code>role=\"img\"</code> and <code>aria-label</code> for accessible identification of graphical content. It serves as a semantic container. The consumer provides all visualization content (SVG, canvas, charting libraries) and all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.figure</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;figure&gt;</code> element with class <code>figure</code></li>\n<li>Verify role=\"img\"` -- identifies the figure as a graphical image to assistive technologies</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing the figure content</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include a visible caption or title near the figure so sighted users understand what it represents. Ensure the figure has sufficient contrast and is not the sole means of conveying critical data.</li>\n<li><strong>Developers</strong>: Write a descriptive <code>label</code> that summarizes the figure's content and purpose, not just a generic title. For complex charts, consider providing a data table as an alternative.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;figure&gt;</code> element with <code>role=\"img\"</code> for semantic figure representation</li>\n<li>The <code>&lt;figure&gt;</code> element provides a natural container for graphical content</li>\n<li>Consumer provides all figure rendering (SVG, canvas, D3, Figure.js, etc.) via the <code>children</code> slot</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the figure element</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>caption</code> — a caption for a table or figure element</li>\n<li><code>image</code> — an image element with alt text</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img</li>\n<li>MDN figure element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<figure class=\"figure\"><div style=\"background:#e5e7eb;height:150px;display:flex;align-items:center;justify-content:center;\">Image placeholder</div><figcaption>Figure caption</figcaption></figure>";
  const svelteSource: string = "// In your Svelte component:\nimport Figure from \"lily-design-system-svelte-headless/components/Figure/Figure.svelte\";\n\n<Figure>\n  <!-- content -->\n</Figure>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Figure from \"./Figure.svelte\";\n  import Caption from \"../Caption/Caption.svelte\";\n<\/script>\n\n<Figure\n  label=\"Orders rose from 12 to 18\"\n  aria-describedby=\"orders-caption\"\n>\n  <svg\n    viewBox=\"0 0 100 50\"\n    aria-hidden=\"true\"\n  >\n    <rect\n      x=\"10\"\n      y=\"20\"\n      width=\"30\"\n      height=\"30\"\n    />\n    <rect\n      x=\"60\"\n      y=\"5\"\n      width=\"30\"\n      height=\"45\"\n    />\n  </svg>\n  <Caption id=\"orders-caption\">January and February totals</Caption>\n</Figure>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Figure — Lily Design System</title>
  <meta name="description" content="A figure is a component used to visually represent data through graphical formats such as bar figures, line figures, pie figures, area figures, and scatter plots. Commonly used in dashboards, repor..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/figure/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: figure</li>
      <li>PascalCase: Figure</li>
      <li>Description: a self-contained figure with optional caption</li>
      <li>Purpose: Pairs a graphic, such as a chart or diagram, with its caption.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;figure&gt;</li>
      <li>CSS class: .figure</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- identifies the figure as a graphical image to assistive technologies</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing the figure content</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing what the figure represents, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the figure visualization content</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
