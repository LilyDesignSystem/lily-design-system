<script lang="ts">
  const intro: string = "<h1>QR Code</h1>\n\n<p>A QR code component provides a headless container for displaying a two-dimensional barcode encoding data such as URLs, text, contact information, or other machine-readable content. Commonly used for sharing links, mobile payments, event check-ins, product information, and authentication workflows, the QR code provides a quick way to transfer information from a screen to a mobile device camera.</p>\n\n<p>The component serves as a semantic container that consumers populate with their preferred rendering approach, whether SVG paths, canvas drawings, or a third-party QR generation library. It uses <code>role=\"img\"</code> with a required <code>aria-label</code> so screen reader users understand what the QR code represents and what action scanning it will perform.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;QrCodeImage label=\"Scan to visit example.com\"&gt;\n  &lt;svg&gt;&lt;!-- QR code SVG paths --&gt;&lt;/svg&gt;\n&lt;/QrCodeImage&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible description of the QR code content via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- QR code rendering (SVG, canvas, or other visual output)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive display container.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- identifies the container as an image for assistive technologies</li>\n<li><code>aria-label</code> -- provides an accessible description of the QR code content, ensuring screen reader users know what the code encodes</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use QrCodeImage to encode URLs, text, or contact information for quick mobile scanning in marketing materials, event check-ins, or payment flows.</li>\n<li>Use QrCodeImage when users need to transfer information from screen to mobile device without manual typing.</li>\n<li>Avoid using QrCodeImage as the sole means of sharing a link; always provide a text-based alternative for accessibility.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as the only way to access information — always pair with a text-based equivalent (a written URL, a copy-link button) so it is accessible to keyboard, screen reader, and desktop users.</li>\n<li>Do not use to encode large or sensitive payloads — large QR codes degrade scanning reliability and printed/screenshotted codes are not secret.</li>\n<li>Do not use as a generic image — use <code>Image</code> for arbitrary pictures, or <code>Icon</code> for symbolic glyphs.</li>\n<li>Do not use without a meaningful <code>label</code> describing what scanning will do, not the raw encoded string.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The QrCodeImage headless component provides a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> and <code>aria-label</code> so screen readers can describe what the QR code encodes. The consumer provides the actual QR code rendering (SVG, canvas, or a third-party library) as children, along with all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.qr-code-image</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>qr-code-image</code></li>\n<li>Verify role=\"img\"` -- identifies the container as an image for assistive technologies</li>\n<li>Verify aria-label` -- provides an accessible description of the QR code content, ensuring screen reader users know what the code encodes</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure the QR code has sufficient size and contrast for reliable scanning, and include a short text label or caption explaining what scanning will do.</li>\n<li><strong>Developers</strong>: Use a proven QR generation library for the children content, and set the <code>aria-label</code> to describe the action (e.g., \"Scan to visit example.com\") rather than the raw encoded data.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> to indicate the container represents an image</li>\n<li>Requires an <code>aria-label</code> describing the encoded content for accessibility</li>\n<li>Consumers provide the actual QR code rendering (SVG, canvas, etc.) as children</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>image</code> — an image element with alt text</li>\n<li><code>icon</code> — a container for displaying an icon</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA img Role: https://www.w3.org/TR/wai-aria-1.2/#img</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"qr-code-image\" role=\"img\" aria-label=\"QR Code\">▣ QR Code ▣</div>";
  const svelteSource: string = "// In your Svelte component:\nimport QrCodeImage from \"lily-design-system-svelte-headless/components/QrCodeImage/QrCodeImage.svelte\";\n\n<QrCodeImage>\n  <!-- content -->\n</QrCodeImage>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import QrCodeImage from \"./QrCodeImage.svelte\";\n<\/script>\n\n<QrCodeImage label=\"Scan to visit example.com\">\n  <svg\n    viewBox=\"0 0 29 29\"\n    width=\"160\"\n    height=\"160\"\n    aria-hidden=\"true\"\n  >\n    <!-- QR code paths supplied by a library -->\n  </svg>\n</QrCodeImage>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>QR Code — Lily Design System</title>
  <meta name="description" content="A QR code component provides a headless container for displaying a two-dimensional barcode encoding data such as URLs, text, contact information, or other machine-readable content. Commonly used fo..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/qr-code-image/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: qr-code-image</li>
      <li>PascalCase: QrCodeImage</li>
      <li>Description: a QR code image generated from text or URL data</li>
      <li>Purpose: Shows a QR code that a phone camera reads, with a text alternative.</li>
      <li>Status: experimental — recent catalog addition with the least accumulated depth; contract may still move</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .qr-code-image</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- identifies the container as an image for assistive technologies</li>
      <li><code>aria-label</code> -- provides an accessible description of the QR code content, ensuring screen reader users know what the code encodes</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible description of the QR code content via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- QR code rendering (SVG, canvas, or other visual output)</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/qr-code-image/pairing-code.html">QR code image: pair a device with a code</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
