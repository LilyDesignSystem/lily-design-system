<script lang="ts">
  const intro: string = "<h1>File Input</h1>\n\n<p>A file input wraps a native <code>&lt;input type=\"file\"&gt;</code> element with accessible labelling. It allows users to select one or more files from their device for upload. The component supports filtering by accepted file types, multiple file selection, and standard form states.</p>\n\n<p>This component is useful in upload forms, profile editors, document management interfaces, and anywhere users need to attach files. It provides a headless wrapper around the native file picker, leaving all visual presentation to the consumer.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Document attachment allowing multiple files:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileInput label=\"Attach supporting documents\" accept=\".pdf,.doc,.docx\" multiple={true} required /&gt;</code></pre>\n\n<p>Single file upload for a form submission:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileInput label=\"Upload signed consent form\" accept=\".pdf\" required /&gt;</code></pre>\n\n<p>Optional photo upload:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FileInput label=\"Upload photo\" accept=\"image/png,image/jpeg\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>accept</code>: string (default: <code>undefined</code>) -- comma-separated list of accepted file types (MIME types or extensions)</li>\n<li><code>multiple</code>: boolean (default: <code>false</code>) -- whether multiple files can be selected</li>\n<li><code>required</code>: boolean (default: <code>false</code>) -- whether a file selection is required</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the file input is disabled</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the input</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None beyond native input behavior -- <strong>Enter</strong> or <strong>Space</strong> opens the file picker dialog when the input is focused (browser-native behavior).</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the file input since no visible <code>&lt;label&gt;</code> element is included</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a native HTML file input element when the simplest file selection is needed.</li>\n<li>Use when users need to select one or more files from their device.</li>\n<li>Use when the native file picker is sufficient and a drag-and-drop area is not needed.</li>\n<li>Use in upload forms, profile editors, or document attachment fields.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when drag-and-drop is needed -- use FileUpload instead.</li>\n<li>Do not use for image selection with preview -- use ImageFileInput instead.</li>\n<li>Do not use when you need a styled upload button with status feedback -- use FileUpload instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;input type=\"file\"&gt;</code> with accessible labeling via <code>aria-label</code>, support for <code>accept</code>, <code>multiple</code>, <code>required</code>, and <code>disabled</code> attributes, and <code>restProps</code> for consumer extensibility. The consumer provides all visual styling, custom button appearance, and any file list display.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.file-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>file-input</code></li>\n<li>Verify aria-label={label}<code> -- provides an accessible name for the file input since no visible </code>&lt;label&gt;` element is included</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Consider pairing the file input with a visible label or instructions about accepted file types and size limits. The default browser styling varies, so plan for custom styling.</li>\n<li><strong>Developers</strong>: Use the <code>accept</code> prop to restrict file types at the browser level, but always validate on the server as well. Access selected files via the input's <code>files</code> property or event handlers.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;input type=\"file\"&gt;</code> element</li>\n<li>Uses <code>aria-label</code> for accessible naming (no visible label element included; consumers can add their own)</li>\n<li>Supports <code>accept</code> attribute for restricting file types (e.g., <code>\"image/*\"</code>, <code>\".pdf,.doc\"</code>)</li>\n<li>Supports <code>multiple</code> attribute for allowing selection of more than one file</li>\n<li>Supports standard HTML form attributes: <code>required</code>, <code>disabled</code></li>\n<li>Spreads <code>restProps</code> for consumer customization (e.g., <code>capture</code>, event handlers)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>file-upload</code> — a drag-and-drop area for uploading files</li>\n<li><code>image-file-input</code> — an input for selecting image files with preview</li>\n<li><code>file-dialog</code> — a dialog for browsing and selecting files</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN input type=\"file\": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"file-input\" type=\"file\" id=\"demo-input\" aria-label=\"FileInput\" />";
  const svelteSource: string = "// In your Svelte component:\nimport FileInput from \"lily-design-system-svelte-headless/components/FileInput/FileInput.svelte\";\n\n<FileInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FileInput from \"./FileInput.svelte\";\n<\/script>\n\n<FileInput\n  label=\"Attach documents\"\n  accept=\".pdf,.doc,.docx\"\n  multiple\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>File Input — Lily Design System</title>
  <meta name="description" content="A file input wraps a native &lt;input type=&quot;file&quot;&gt; element with accessible labelling. It allows users to select one or more files from their device for upload. The component supports filtering by acce..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/file-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: file-input</li>
      <li>PascalCase: FileInput</li>
      <li>Description: an input for selecting files from the file system &lt;input type="file"&gt;</li>
      <li>Purpose: Lets the user choose files to send, from their device, through the native file control that assistive technology already understands.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .file-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the file input since no visible <code>&lt;label&gt;</code> element is included</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name via <code>aria-label</code></li>
      <li><code>accept</code>: string (default: <code>undefined</code>) -- comma-separated list of accepted file types (MIME types or extensions)</li>
      <li><code>multiple</code>: boolean (default: <code>false</code>) -- whether multiple files can be selected</li>
      <li><code>required</code>: boolean (default: <code>false</code>) -- whether a file selection is required</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the file input is disabled</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the input</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
