<script lang="ts">
  const intro: string = "<h1>DescriptionListItem</h1>\n\n<p>One key-value pair in a description list using dt and dd elements.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DescriptionListItem term=\"Email\" description=\"user@example.com\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>term</code></td><td>string (required)</td><td>—</td><td>Term shown in the <code>&lt;dt&gt;</code></td></tr>\n<tr><td><code>description</code></td><td>string</td><td>—</td><td>Description shown in the <code>&lt;dd&gt;</code> (when no children slot)</td></tr>\n<tr><td><code>children</code></td><td>slot</td><td>—</td><td>Custom description content (overrides <code>description</code>)</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;div&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>No keyboard interactions</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;dt&gt;</code> and <code>&lt;dd&gt;</code> retain their native term/description semantics inside the wrapper</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>As a child of <code>DescriptionList</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>SummaryListItem</code> when the row also needs an inline change link</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.description-list-item</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>description-list</code> — parent list</li>\n<li><code>summary-list-item</code> — change-link summary list item</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dt\">MDN dt element</a></li>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dd\">MDN dd element</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> wrapping a <code>&lt;dt&gt;</code> (term) and a <code>&lt;dd&gt;</code> (description) so each item is a single styling unit while preserving native list semantics</li>\n<li>Per HTML5, wrapping <code>&lt;dt&gt;</code>/<code>&lt;dd&gt;</code> pairs in a <code>&lt;div&gt;</code> inside <code>&lt;dl&gt;</code> is valid</li>\n<li>Term and description text come through props or slots</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;div&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<dl class=\"description-list\"><div class=\"description-list-item\"><dt>Arrival</dt><dd>Friday</dd></div></dl>";
  const svelteSource: string = "// In your Svelte component:\nimport DescriptionListItem from \"lily-design-system-svelte-headless/components/DescriptionListItem/DescriptionListItem.svelte\";\n\n<DescriptionListItem>\n  <!-- DescriptionListItem content -->\n</DescriptionListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DescriptionList from \"../DescriptionList/DescriptionList.svelte\";\n  import DescriptionListItem from \"./DescriptionListItem.svelte\";\n<\/script>\n\n<DescriptionList aria-label=\"Delivery details\"\n  ><DescriptionListItem\n    ><dt>Arrival</dt>\n    <dd>Friday</dd></DescriptionListItem\n  ><DescriptionListItem\n    ><dt>Collection point</dt>\n    <dd>Station entrance</dd></DescriptionListItem\n  ></DescriptionList\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DescriptionListItem — Lily Design System</title>
  <meta name="description" content="One key-value pair in a description list using dt and dd elements." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/description-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: description-list-item</li>
      <li>PascalCase: DescriptionListItem</li>
      <li>Description: one key-value pair in a description list using dt and dd elements</li>
      <li>Purpose: Holds one name and its value in a description list.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .description-list-item</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;dt&gt;</code> and <code>&lt;dd&gt;</code> retain their native term/description semantics inside the wrapper</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) (default: —) — The <code>&lt;dt&gt;</code> and <code>&lt;dd&gt;</code> elements</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
