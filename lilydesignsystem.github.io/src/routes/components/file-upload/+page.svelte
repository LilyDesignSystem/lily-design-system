<script lang="ts">
  const intro: string = "<h1>File Upload</h1>\n\n<p>A file upload component provides a button-triggered file picker for uploading files. It combines a hidden file input with a visible button and a live status region that announces how many files have been selected. This pattern is useful for document uploads, image uploads, or any form that accepts file attachments.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Upload a scan of your referral letter\"&gt;\n  &lt;Hint&gt;The file must be a JPG, PNG, or PDF and be smaller than 5MB&lt;/Hint&gt;\n  &lt;FileUpload label=\"Upload files\" accept=\".jpg,.png,.pdf\" onchange={handleFiles} /&gt;\n&lt;/Field&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Upload your test results\" error=\"true\"&gt;\n  &lt;ErrorMessage&gt;The selected file must be smaller than 5MB&lt;/ErrorMessage&gt;\n  &lt;FileUpload label=\"Upload files\" accept=\".jpg,.png,.pdf\" onchange={handleFiles} /&gt;\n&lt;/Field&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the upload button, also used as visible button text</li>\n<li><code>accept</code>: string (default: <code>undefined</code>) -- accepted file types (e.g., <code>\".pdf\"</code>, <code>\"image/*\"</code>)</li>\n<li><code>multiple</code>: boolean (default: <code>false</code>) -- whether to allow selecting multiple files</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the button is disabled</li>\n<li><code>onchange</code>: function (default: <code>undefined</code>) -- callback receiving <code>FileList | null</code> when files are selected</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None beyond native button behavior -- Tab to focus the button, Enter or Space to activate the file picker dialog.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the upload button</li>\n<li><code>aria-live=\"polite\"</code> -- on the status span, announces file selection count without interrupting the user</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when file upload is critical to delivering your service, such as uploading medical documents, photos, or identification.</li>\n<li>Use with clear guidance about accepted file types and maximum file size.</li>\n<li>Use with descriptive error messages that tell users exactly what went wrong and how to fix it.</li>\n<li>Use drag-and-drop alongside the file input button for an enhanced experience where supported.</li>\n<li>Use when a more polished upload experience is needed compared to a raw FileInput.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when the information could be collected through form fields instead -- text input is simpler and more accessible.</li>\n<li>Do not use for image selection with preview -- use ImageFileInput which provides a preview before upload.</li>\n<li>Do not use for browsing and managing existing files -- use FileManager or FileDialog for that purpose.</li>\n<li>Do not use without specifying accepted file types -- users need to know what formats are allowed.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;button&gt;</code> trigger, a hidden <code>&lt;input type=\"file\"&gt;</code>, and a status <code>&lt;span&gt;</code> with <code>aria-live=\"polite\"</code> that announces file selection changes. It manages the input ref and file count internally. The consumer provides all visual styling for the button, status text, and overall layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.file-upload</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>file-upload</code></li>\n<li>Verify aria-label=\"...\"` -- provides an accessible name for the upload button</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Style the upload button prominently and display the file count or file names near the button after selection. Include accepted file type hints in nearby text.</li>\n<li><strong>Developers</strong>: Use the <code>onchange</code> callback to receive the <code>FileList</code> for processing. The <code>data-file-count</code> attribute on the status span can be used for conditional CSS styling or testing.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> container with a <code>&lt;button&gt;</code>, hidden <code>&lt;input type=\"file\"&gt;</code>, and a status <code>&lt;span&gt;</code></li>\n<li>The button triggers the hidden file input via <code>click()</code> on the input ref</li>\n<li>Uses reactive state for the input element reference (<code>inputRef</code>) and the selected file count (<code>fileCount</code>)</li>\n<li>The status <code>&lt;span&gt;</code> uses <code>aria-live=\"polite\"</code> to announce file selection changes to screen readers</li>\n<li>Exposes a <code>data-file-count</code> attribute on the status span for consumer CSS or testing</li>\n<li>The <code>onchange</code> callback receives the native <code>FileList</code> object</li>\n<li>Prevents default submit behavior by using <code>type=\"button\"</code> on the trigger</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>file-input</code> — an input for selecting files from the file system &lt;input type=\"file\"&gt;</li>\n<li><code>file-manager</code> — a file browser for navigating and managing files</li>\n<li><code>download-button</code> — a download link styled as a button, with optional file size and format metadata</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN <code>&lt;input type=\"file\"&gt;</code>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"file-upload\"><p>Drag and drop files here or click to browse</p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport FileUpload from \"lily-design-system-svelte-headless/components/FileUpload/FileUpload.svelte\";\n\n<FileUpload>\n  <!-- content -->\n</FileUpload>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FileUpload from \"./FileUpload.svelte\";\n<\/script>\n\n<FileUpload\n  label=\"Select a PDF\"\n  accept=\".pdf\"\n  selectedLabel={() => \"PDF selected\"}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>File Upload — Lily Design System</title>
  <meta name="description" content="A file upload component provides a button-triggered file picker for uploading files. It combines a hidden file input with a visible button and a live status region that announces how many files hav..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/file-upload/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: file-upload</li>
      <li>PascalCase: FileUpload</li>
      <li>Description: a drag-and-drop area for uploading files</li>
      <li>Purpose: Lets people choose files to send, with a button that opens the file picker.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .file-upload</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label="..."</code> -- provides an accessible name for the upload button</li>
      <li><code>aria-live="polite"</code> -- on the status span, announces file selection count without interrupting the user</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the upload button, also used as visible button text</li>
      <li><code>accept</code>: string (default: <code>undefined</code>) -- accepted file types (e.g., <code>".pdf"</code>, <code>"image/*"</code>)</li>
      <li><code>multiple</code>: boolean (default: <code>false</code>) -- whether to allow selecting multiple files</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the button is disabled</li>
      <li><code>onchange</code>: function (default: <code>undefined</code>) -- callback receiving <code>FileList | null</code> when files are selected</li>
      <li><code>selectedLabel</code>: <code>(count: number) =&gt; string</code> (default: <code>undefined</code>) -- the live region's status for a count of files, in the consumer's words; plural forms are theirs. Without it the region stays empty: no English default</li>
      <li><code>dropZone</code>: boolean (default false) -- the root also accepts dropped files, into the same callback and count, with <code>data-drop-zone</code> and, while a file is held over it, <code>data-drag-over</code>; dragging is never the only way, since the button still chooses files and the drop zone adds no tab stop (WCAG 2.5.7). Without <code>multiple</code> only the first dropped file is kept. Not in Blazor, which reads files only through <code>InputFile</code></li>
      <li><code>live</code>: <code>"polite"</code> | <code>"assertive"</code> | <code>"off"</code> (default: <code>"polite"</code>) -- the live region's <code>aria-live</code>: <code>"assertive"</code> interrupts the screen reader, for a message the user must hear at once; <code>"off"</code> announces nothing</li>
      <li><code>atomic</code>: boolean (optional) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed; left out by default</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
