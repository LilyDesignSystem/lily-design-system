<script lang="ts">
  const intro: string = "<h1>DocumentListItem</h1>\n\n<p>One document entry in a document list.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DocumentListItem title=\"Annual report\" href=\"/annual.pdf\" type=\"PDF\" size=\"1.2 MB\" modified=\"14 January 2026\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>title</code></td><td>string (required)</td><td>—</td><td>Document title (link text)</td></tr>\n<tr><td><code>href</code></td><td>string (required)</td><td>—</td><td>Document URL</td></tr>\n<tr><td><code>type</code></td><td>string</td><td>—</td><td>File type label, e.g. <code>\"PDF\"</code>, <code>\"DOCX\"</code></td></tr>\n<tr><td><code>size</code></td><td>string</td><td>—</td><td>File size, e.g. <code>\"1.2 MB\"</code></td></tr>\n<tr><td><code>modified</code></td><td>string</td><td>—</td><td>Last-modified date string</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;li&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab moves focus onto the document link</li>\n<li>Enter activates the link to download the document (native browser behaviour)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Native anchor and list-item semantics</li>\n<li>The link's accessible name combines the title and the file type/size when announced by screen readers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>As a child of <code>DocumentList</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>DownloadButton</code> for a single, prominent download action</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.document-list-item</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>document-list</code> — parent list</li>\n<li><code>download-button</code> — single download link styled as a button</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download\">MDN download attribute</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders an <code>&lt;li&gt;</code> containing the document title (as a link), file type, file size, and optional last-modified date</li>\n<li>Title is rendered as an <code>&lt;a download&gt;</code> so browsers offer a download dialog</li>\n<li>Metadata (type, size, modified) is rendered in <code>&lt;span&gt;</code> elements</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;li&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"document-list-item\" aria-label=\"one document entry in a document list\">DocumentListItem</div>";
  const svelteSource: string = "// In your Svelte component:\nimport DocumentListItem from \"lily-design-system-svelte-headless/components/DocumentListItem/DocumentListItem.svelte\";\n\n<DocumentListItem>\n  <!-- DocumentListItem content -->\n</DocumentListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DocumentList from \"../DocumentList/DocumentList.svelte\";\n  import DocumentListItem from \"./DocumentListItem.svelte\";\n<\/script>\n\n<DocumentList label=\"Meeting documents\"\n  ><DocumentListItem><a href=\"/agenda.pdf\">Agenda (PDF)</a></DocumentListItem><DocumentListItem\n    ><a href=\"/minutes.pdf\">Minutes (PDF)</a></DocumentListItem\n  ></DocumentList\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DocumentListItem — Lily Design System</title>
  <meta name="description" content="One document entry in a document list." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/document-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: document-list-item</li>
      <li>PascalCase: DocumentListItem</li>
      <li>Description: one document entry in a document list</li>
      <li>Purpose: Holds one document's title and details.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .document-list-item</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native anchor and list-item semantics</li>
      <li>The link's accessible name combines the title and the file type/size when announced by screen readers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab moves focus onto the document link</li>
      <li>Enter activates the link (native browser behaviour)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) (default: —) — The document link and its details</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;li&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/document-list/changed-files.html">Document list: the files an agent reply changed</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
