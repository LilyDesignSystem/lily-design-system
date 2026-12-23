<script lang="ts">
  const intro: string = "<h1>File Dialog</h1>\n\n<p>A file dialog provides a modal dialog for file-related operations such as opening, saving, or managing files. It renders a native <code>&lt;dialog&gt;</code> element conditionally based on its <code>open</code> state, with accessible labelling and keyboard dismissal support.</p>\n\n<p>This component is useful in applications that need custom file operation interfaces, such as file managers, document editors, or content management systems. The consumer provides all dialog content -- file lists, action buttons, and navigation controls -- as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>File open dialog with a file list and actions:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileDialog label=\"Open file\" open={fileDialogOpen}&gt;\n  &lt;h2&gt;Select a file&lt;/h2&gt;\n  &lt;ul&gt;\n    &lt;li&gt;&lt;button onclick={() =&gt; selectFile('report.pdf')}&gt;report.pdf&lt;/button&gt;&lt;/li&gt;\n    &lt;li&gt;&lt;button onclick={() =&gt; selectFile('data.csv')}&gt;data.csv&lt;/button&gt;&lt;/li&gt;\n    &lt;li&gt;&lt;button onclick={() =&gt; selectFile('photo.jpg')}&gt;photo.jpg&lt;/button&gt;&lt;/li&gt;\n  &lt;/ul&gt;\n  &lt;button onclick={() =&gt; (fileDialogOpen = false)}&gt;Cancel&lt;/button&gt;\n&lt;/FileDialog&gt;</code></pre>\n\n<p>Save-as dialog:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileDialog label=\"Save as\" open={saveDialogOpen}&gt;\n  &lt;label for=\"filename\"&gt;File name&lt;/label&gt;\n  &lt;input id=\"filename\" type=\"text\" value={fileName} /&gt;\n  &lt;button onclick={saveFile}&gt;Save&lt;/button&gt;\n  &lt;button onclick={() =&gt; (saveDialogOpen = false)}&gt;Cancel&lt;/button&gt;\n&lt;/FileDialog&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the dialog, applied as <code>aria-label</code></li>\n<li><code>open</code>: boolean (default: false) -- whether the dialog is visible, two-way bindable via <code>open</code></li>\n<li><code>children</code>: slot (required) -- dialog content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: closes the dialog by setting <code>open</code> to <code>false</code></li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the dialog</li>\n<li>Native <code>&lt;dialog&gt;</code> element -- provides implicit <code>role=\"dialog\"</code> semantics</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a dialog interface for browsing and selecting files.</li>\n<li>Use for custom file operation interfaces such as open, save, or browse dialogs.</li>\n<li>Use in file managers, document editors, or CMS applications.</li>\n<li>Use when you need more control over the file selection UI than the native file picker provides.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simple file uploads -- use FileUpload instead.</li>\n<li>Do not use for file management and browsing within a page section -- use FileManager instead.</li>\n<li>Do not use when the modal content is not file-specific -- use Dialog instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;dialog&gt;</code> element with conditional rendering, accessible labeling via <code>aria-label</code>, keyboard dismissal with Escape, and two-way binding on <code>open</code>. The consumer provides all visual styling, file listing content, navigation controls, and action buttons.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.file-dialog</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;dialog&gt;</code> element with class <code>file-dialog</code></li>\n<li>Verify aria-label={label}` -- provides an accessible name for the dialog</li>\n<li>Verify Native <code>&lt;dialog&gt;</code> element -- provides implicit <code>role=\"dialog\"</code> semantics</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include clear action buttons (Open, Cancel) and a file list or navigation area within the dialog. Provide visual feedback for the currently selected file.</li>\n<li><strong>Developers</strong>: Manage focus by moving it into the dialog when opened and returning it to the trigger on close. Use the <code>open</code> binding to coordinate visibility with parent component state.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Conditionally renders a <code>&lt;dialog open&gt;</code> element only when <code>open</code> is true</li>\n<li>Supports two-way binding on the <code>open</code> prop for two-way state binding</li>\n<li>Uses the native <code>&lt;dialog&gt;</code> HTML element with the <code>open</code> attribute</li>\n<li>Sets <code>tabindex=\"-1\"</code> to allow the dialog to receive focus programmatically</li>\n<li>Escape key handler sets <code>open</code> to <code>false</code></li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;dialog&gt;</code> for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>file-input</code> — an input for selecting files from the file system &lt;input type=\"file\"&gt;</li>\n<li><code>file-manager</code> — a file browser for navigating and managing files</li>\n<li><code>dialog</code> — a modal or non-modal dialog window</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</li>\n<li>MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<dialog class=\"file-dialog\" aria-label=\"Choose a file\" open><p>Select a file</p></dialog>";
  const svelteSource: string = "// In your Svelte component:\nimport FileDialog from \"lily-design-system-svelte-headless/components/FileDialog/FileDialog.svelte\";\n\n<FileDialog label=\"Dialog\" open>\n  <!-- dialog content -->\n</FileDialog>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FileDialog from \"./FileDialog.svelte\";\n  let open = $state(false);\n  const files = [{ name: \"Budget.csv\" }, { name: \"Plan.pdf\" }];\n<\/script>\n\n<button\n  type=\"button\"\n  onclick={() => (open = true)}>Open open file</button\n>\n<FileDialog\n  label=\"Open file\"\n  bind:open\n>\n  <ul>\n    {#each files as f}<li>{f.name}</li>{/each}\n  </ul>\n  <button\n    type=\"button\"\n    onclick={() => (open = false)}>Cancel</button\n  >\n</FileDialog>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>File Dialog — Lily Design System</title>
  <meta name="description" content="A file dialog provides a modal dialog for file-related operations such as opening, saving, or managing files. It renders a native &lt;dialog&gt; element conditionally based on its open state, with access..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/file-dialog/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: file-dialog</li>
      <li>PascalCase: FileDialog</li>
      <li>Description: a dialog for browsing and selecting files</li>
      <li>Purpose: Opens a modal for choosing, opening or saving files. Use file upload for a single field in a form.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .file-dialog</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the dialog</li>
      <li><code>aria-modal="true"</code> -- opened with <code>showModal()</code></li>
      <li>Native <code>&lt;dialog&gt;</code> element -- provides implicit <code>role="dialog"</code> semantics</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Escape: closes the dialog by setting <code>open</code> to <code>false</code> — except while a popup inside it (a <code>popover="auto"</code> such as a dropdown menu or popover) is open: the browser closes the popup on that Escape and the modal stays open, so a second Escape closes it (tasks.md P76-T4, P76-T4a; every catalog)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the dialog, applied as <code>aria-label</code></li>
      <li><code>open</code>: boolean (default: false) -- whether the dialog is visible, two-way bindable via <code>open</code></li>
      <li><code>children</code>: slot (required) -- dialog content</li>
      <li>Closing (fixed): Escape closes it and sets <code>open</code> to false; a click outside does not.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
