<script lang="ts">
  const intro: string = "<h1>File Manager</h1>\n\n<p>A file manager is a component that provides an interface for browsing, organizing, and managing files and directories. Commonly used in content management systems, cloud storage applications, document editors, and admin dashboards, the file manager enables users to navigate folder hierarchies, view file listings, and perform operations such as uploading, downloading, renaming, and deleting files.</p>\n\n<p>This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> and an accessible label, defining a semantic boundary for the file management area. The consumer provides the file listing, navigation controls, and interaction behavior as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Project file browser with folder navigation:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileManager label=\"Project files\"&gt;\n    &lt;nav aria-label=\"Folder breadcrumb\"&gt;\n        &lt;a href=\"/\"&gt;Root&lt;/a&gt; / &lt;a href=\"/docs\"&gt;docs&lt;/a&gt;\n    &lt;/nav&gt;\n    &lt;ul&gt;\n        &lt;li&gt;&lt;button&gt;📁 reports/&lt;/button&gt;&lt;/li&gt;\n        &lt;li&gt;&lt;button&gt;📄 meeting-notes.pdf&lt;/button&gt;&lt;/li&gt;\n        &lt;li&gt;&lt;button&gt;📄 budget.xlsx&lt;/button&gt;&lt;/li&gt;\n    &lt;/ul&gt;\n    &lt;div&gt;\n        &lt;button&gt;Upload&lt;/button&gt;\n        &lt;button&gt;New folder&lt;/button&gt;\n    &lt;/div&gt;\n&lt;/FileManager&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the file manager, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the file browser content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement keyboard navigation for file selection, folder traversal, and action triggers as appropriate.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"region\"</code> -- defines the file manager as a named landmark section</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the region</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for browsing, navigating, and managing files in a directory structure.</li>\n<li>Use in CMS applications, cloud storage dashboards, or document editors.</li>\n<li>Use when users need to navigate folder hierarchies, view file listings, and perform file operations.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simple single-file upload -- use FileUpload instead.</li>\n<li>Do not use for file selection in a modal dialog -- use FileDialog instead.</li>\n<li>Do not use for a basic file input without browsing -- use FileInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> and <code>aria-label</code>, defining a named landmark that screen reader users can navigate to directly. The consumer provides all visual styling, file listing content, folder navigation, action controls, and keyboard navigation.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.file-manager</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>file-manager</code></li>\n<li>Verify role=\"region\"` -- defines the file manager as a named landmark section</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the region</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Organize the interface with clear navigation (breadcrumbs or tree view), a file list area, and contextual action buttons. Use icons to differentiate file types and folders.</li>\n<li><strong>Developers</strong>: Implement keyboard navigation for file selection and folder traversal. Use the region landmark to help screen reader users locate the file manager quickly within the page.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> to define a named landmark for the file management area</li>\n<li>Consumer provides all file listing, folder navigation, and action controls as children</li>\n<li>The region role with a label allows screen reader users to navigate directly to this section</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the container</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>file-upload</code> — a drag-and-drop area for uploading files</li>\n<li><code>file-dialog</code> — a dialog for browsing and selecting files</li>\n<li><code>tree-nav</code> — a hierarchical navigation with expandable branches</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region</li>\n<li>WAI-ARIA Landmark Regions: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"file-manager\"><ul><li>📁 Documents</li><li>📁 Images</li><li>📄 readme.txt</li></ul></div>";
  const svelteSource: string = "// In your Svelte component:\nimport FileManager from \"lily-design-system-svelte-headless/components/FileManager/FileManager.svelte\";\n\n<FileManager>\n  <!-- content -->\n</FileManager>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FileManager from \"./FileManager.svelte\";\n  import FileDialog from \"../FileDialog/FileDialog.svelte\";\n  let open = $state(false);\n  let selected = $state(\"\");\n<\/script>\n\n<FileManager label=\"Project files\">\n  <button\n    type=\"button\"\n    onclick={() => (open = true)}>Choose a file</button\n  >\n  <p role=\"status\">{selected}</p>\n  <FileDialog\n    label=\"Recent files\"\n    bind:open\n  >\n    {#each [\"Proposal.pdf\", \"Budget.csv\"] as file}\n      <button\n        type=\"button\"\n        onclick={() => {\n          selected = file;\n          open = false;\n        }}>{file}</button\n      >\n    {/each}\n    <button\n      type=\"button\"\n      onclick={() => (open = false)}>Cancel</button\n    >\n  </FileDialog>\n</FileManager>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>File Manager — Lily Design System</title>
  <meta name="description" content="A file manager is a component that provides an interface for browsing, organizing, and managing files and directories. Commonly used in content management systems, cloud storage applications, docum..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/file-manager/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: file-manager</li>
      <li>PascalCase: FileManager</li>
      <li>Description: a file browser for navigating and managing files</li>
      <li>Purpose: Lets people browse, organise and manage files and folders.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .file-manager</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="region"</code> -- defines the file manager as a named landmark section</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the region</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing the file manager, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the file browser content</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
