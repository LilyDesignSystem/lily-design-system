<script lang="ts">
  const intro: string = "<h1>DescriptionList</h1>\n\n<p>A definition list displaying information in key-value format &lt;dl&gt;.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DescriptionList&gt;\n  &lt;DescriptionListItem term=\"Date of birth\" description=\"14 January 1990\" /&gt;\n  &lt;DescriptionListItem term=\"Address\" description=\"1 Example Road, London\" /&gt;\n&lt;/DescriptionList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>children</code></td><td>slot (required)</td><td>—</td><td><code>DescriptionListItem</code> children</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;dl&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>No keyboard interactions — this is a passive content list</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Native <code>&lt;dl&gt;</code> semantics describe a list of associated terms and descriptions</li>\n<li>Screen readers announce the term/description relationship</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Displaying read-only details (profile information, summary metadata) where each value is paired with a label</li>\n<li>Glossaries, definitions, FAQs in a structured format</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>SummaryList</code> when each row also needs an inline change/edit action</li>\n<li>Use <code>DataTable</code> for tabular data with column headers shared across rows</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.description-list</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>description-list-item</code> — child term/description pair</li>\n<li><code>summary-list</code> — change-link summary list</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl\">MDN dl element</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;dl&gt;</code> element with <code>DescriptionListItem</code> children</li>\n<li>Each child wraps a <code>&lt;dt&gt;</code> term and one or more <code>&lt;dd&gt;</code> descriptions</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;dl&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"description-list\" aria-label=\"a definition list displaying information in key-value format <dl>\">DescriptionList</div>";
  const svelteSource: string = "// In your Svelte component:\nimport DescriptionList from \"lily-design-system-svelte-headless/components/DescriptionList/DescriptionList.svelte\";\n\n<DescriptionList>\n  <!-- list children -->\n</DescriptionList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DescriptionList from \"./DescriptionList.svelte\";\n  import DescriptionListItem from \"../DescriptionListItem/DescriptionListItem.svelte\";\n<\/script>\n\n<DescriptionList aria-label=\"Delivery details\"\n  ><DescriptionListItem\n    ><dt>Arrival</dt>\n    <dd>Friday</dd></DescriptionListItem\n  ><DescriptionListItem\n    ><dt>Collection point</dt>\n    <dd>Station entrance</dd></DescriptionListItem\n  ></DescriptionList\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DescriptionList — Lily Design System</title>
  <meta name="description" content="A definition list displaying information in key-value format &lt;dl&gt;." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/description-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: description-list</li>
      <li>PascalCase: DescriptionList</li>
      <li>Description: a definition list displaying information in key-value format &lt;dl&gt;</li>
      <li>Purpose: Pairs names with values, such as the fields of a record, in a list of terms and descriptions.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;dl&gt;</li>
      <li>CSS class: .description-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native <code>&lt;dl&gt;</code> semantics describe a list of associated terms and descriptions</li>
      <li>Screen readers announce the term/description relationship</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive content list</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) (default: —) — <code>DescriptionListItem</code> children</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;dl&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
