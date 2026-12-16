<script lang="ts">
  const intro: string = "<h1>Image File Input</h1>\n\n<p>An image input provides a file upload control that is pre-configured to accept image files. It wraps a native <code>&lt;input type=\"file\"&gt;</code> element with accessible labeling and sensible defaults for image selection. This component is useful for profile photo uploads, gallery image selection, document scanning, and any form that requires image file input.</p>\n\n<p>The consumer can override the accepted file types, control required/disabled states, and add additional attributes as needed.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Profile photo upload:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ImageFileInput label=\"Upload profile photo\" accept=\"image/png, image/jpeg\" required /&gt;</code></pre>\n\n<p>Medical image attachment:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ImageFileInput label=\"Upload scan image\" accept=\"image/png, image/jpeg, image/dicom\" /&gt;</code></pre>\n\n<p>ID document scan:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ImageFileInput label=\"Upload ID photo\" accept=\"image/png, image/jpeg\" required /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>\n<li><code>accept</code>: string (default: <code>\"image/*\"</code>) -- MIME type filter for the file picker dialog.</li>\n<li><code>required</code>: boolean (default: <code>false</code>) -- whether the input is required for form submission.</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the input is disabled.</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code> element.</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component uses the native <code>&lt;input type=\"file\"&gt;</code> element, which provides built-in keyboard support (Tab to focus, Enter or Space to open the file picker dialog).</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> -- provides an accessible name for the file input when no visible label is present.</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting image files with a preview before upload.</li>\n<li>Use for profile photos, document scans, or medical images.</li>\n<li>Use when you want to pre-filter the file picker to image files only via <code>accept=\"image/*\"</code>.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for non-image files -- use FileUpload or FileInput instead.</li>\n<li>Do not use without needing an image-specific file picker -- use FileInput instead.</li>\n<li>Do not use when drag-and-drop is needed -- use FileUpload instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;input type=\"file\"&gt;</code> with <code>accept=\"image/*\"</code> and <code>aria-label</code> for accessible file selection. The consumer provides all visual styling including the file button appearance, drag-and-drop zones, and image preview functionality.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.image-file-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>image-file-input</code></li>\n<li>Verify aria-label` -- provides an accessible name for the file input when no visible label is present.</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Consider adding an image preview area adjacent to the input so users can confirm their selection. Show accepted file type guidance near the input.</li>\n<li><strong>Developers</strong>: Narrow the <code>accept</code> prop to specific MIME types (e.g., <code>\"image/png, image/jpeg\"</code>) when only certain formats are supported. Validate file size on the client side before submission.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a single <code>&lt;input type=\"file\"&gt;</code> element with <code>accept=\"image/*\"</code> by default.</li>\n<li>Uses <code>aria-label</code> for accessible naming since there is no visible <code>&lt;label&gt;</code> element.</li>\n<li>Supports <code>required</code> and <code>disabled</code> native input attributes.</li>\n<li>The <code>accept</code> prop defaults to <code>\"image/*\"</code> but can be narrowed (e.g., <code>\"image/png, image/jpeg\"</code>).</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;input&gt;</code> for consumer customization.</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>file-input</code> — an input for selecting files from the file system &lt;input type=\"file\"&gt;</li>\n<li><code>file-upload</code> — a drag-and-drop area for uploading files</li>\n<li><code>image</code> — an image element with alt text</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN Input type=\"file\": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<input class=\"image-file-input\" type=\"file\" accept=\"image/*\" aria-label=\"Choose image\" />";
  const svelteSource: string = "// In your Svelte component:\nimport ImageFileInput from \"lily-design-system-svelte-headless/components/ImageFileInput/ImageFileInput.svelte\";\n\n<ImageFileInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ImageFileInput from \"./ImageFileInput.svelte\";\n<\/script>\n\n<ImageFileInput label=\"Upload profile photo\" />\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Image File Input — Lily Design System</title>
  <meta name="description" content="An image input provides a file upload control that is pre-configured to accept image files. It wraps a native &lt;input type=&quot;file&quot;&gt; element with accessible labeling and sensible defaults for image se..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/image-file-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: image-file-input</li>
      <li>PascalCase: ImageFileInput</li>
      <li>Description: an input for selecting image files with preview</li>
      <li>Purpose: Chooses an image file from the device to upload.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .image-file-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label</code> -- provides an accessible name for the file input when no visible label is present.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name applied via <code>aria-label</code>.</li>
      <li><code>accept</code>: string (default: <code>"image/*"</code>) -- MIME type filter for the file picker dialog.</li>
      <li><code>required</code>: boolean (default: <code>false</code>) -- whether the input is required for form submission.</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the input is disabled.</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code> element.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
