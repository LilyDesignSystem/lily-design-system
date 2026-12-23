<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>DocumentList</h1>\n<p>A list displaying documents with titles and metadata.</p>\n<p><strong>Status:</strong> beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DocumentList&gt;\n  &lt;DocumentListItem\n    title=&quot;Annual report 2025&quot;\n    href=&quot;/docs/annual-2025.pdf&quot;\n    type=&quot;PDF&quot;\n    size=&quot;1.2 MB&quot;\n  /&gt;\n  &lt;DocumentListItem\n    title=&quot;Statement of accounts&quot;\n    href=&quot;/docs/accounts-2025.pdf&quot;\n    type=&quot;PDF&quot;\n    size=&quot;540 KB&quot;\n  /&gt;\n&lt;/DocumentList&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<table>\n<thead>\n<tr>\n<th>Prop</th>\n<th>Type</th>\n<th>Default</th>\n<th>Description</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>children</code></td>\n<td>slot (required)</td>\n<td>—</td>\n<td><code>DocumentListItem</code> children</td>\n</tr>\n<tr>\n<td><code>...restProps</code></td>\n<td>HTML attributes</td>\n<td>—</td>\n<td>Spread onto the root <code>&lt;ul&gt;</code></td>\n</tr>\n</tbody></table>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>No keyboard interactions on the list itself</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>Native list semantics announce the count of items</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Displaying a list of attachments, downloads, or related documents on a page</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Use <code>CollectionList</code> for general content collections (articles, products)</li>\n<li>Use <code>DataTable</code> when document metadata needs sortable columns</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n<h2>Styles</h2>\n<p>The component renders with <code>.document-list</code> as the root class. No default styles are included.</p>\n<h2>Related components</h2>\n<ul>\n<li><code>document-list-item</code> — child item</li>\n<li><code>collection-list</code> — generic content collection</li>\n<li><code>download-button</code> — single download link styled as a button</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol\">MDN ol element</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders an <code>&lt;ul&gt;</code> of <code>DocumentListItem</code> children</li>\n<li>Used to list downloadable or related documents (PDFs, attachments, references)</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;ul&gt;</code></li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ul class=\"document-list\" aria-label=\"Documents\"><li class=\"document-list-item\"><a href=\"#\">Annual report 2025 (PDF, 2 MB)</a></li><li class=\"document-list-item\"><a href=\"#\">Privacy notice (PDF, 150 KB)</a></li></ul>";
  const svelteSource: string = "// In your Svelte component:\nimport DocumentList from \"lily-design-system-svelte-headless/components/DocumentList/DocumentList.svelte\";\n\n<DocumentList>\n  <!-- content -->\n</DocumentList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DocumentList from \"./DocumentList.svelte\";\n  import DocumentListItem from \"../DocumentListItem/DocumentListItem.svelte\";\n<\/script>\n\n<DocumentList label=\"Meeting documents\"\n  ><DocumentListItem><a href=\"/agenda.pdf\">Agenda (PDF)</a></DocumentListItem><DocumentListItem\n    ><a href=\"/minutes.pdf\">Minutes (PDF)</a></DocumentListItem\n  ></DocumentList\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DocumentList — Lily Design System</title>
  <meta name="description" content="A list displaying documents with titles and metadata." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/document-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: document-list</li>
      <li>PascalCase: DocumentList</li>
      <li>Description: a list displaying documents with titles and metadata</li>
      <li>Purpose: Lists documents with their titles and details, such as date and size.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;ul&gt;</li>
      <li>CSS class: .document-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native ordered list semantics</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions on the list itself</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) (default: —) — <code>DocumentListItem</code> children</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;ul&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/document-list/changed-files.html">Document list: the files an agent reply changed</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
