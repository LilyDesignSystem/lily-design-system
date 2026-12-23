<script lang="ts">
  const intro: string = "<h1>Image Cropper</h1>\n\n<p>An image cropper provides a headless container for cropping and resizing an image to a selected region, typically using mouse, touch, or stylus input to move and resize a crop rectangle. Commonly used in avatar and profile-photo editors, media upload workflows, document scanning, and content management systems, the image cropper brings the familiar drag-to-frame experience to digital interfaces.</p>\n\n<p>The component serves as a semantic container that consumers populate with their preferred cropping implementation, whether an HTML image with an overlay, a canvas, SVG resize handles, or a third-party cropping library. It uses <code>role=\"application\"</code> to support complex pointer interactions, along with an accessible label describing the cropping purpose.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic image cropper with an image and overlay:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ImageCropper label=\"Crop your profile photo\"&gt;\n  &lt;img src=\"/uploads/photo.jpg\" alt=\"Photo to crop\" /&gt;\n&lt;/ImageCropper&gt;</code></pre>\n\n<p>Image cropper in an avatar upload flow:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Update profile photo\" onsubmit={handleUpload}&gt;\n  &lt;Field label=\"Profile photo\" required&gt;\n    &lt;ImageCropper label=\"Crop your profile photo to a square\"&gt;\n      &lt;img src={previewUrl} alt=\"Selected photo to crop\" id=\"avatar-crop\" /&gt;\n    &lt;/ImageCropper&gt;\n  &lt;/Field&gt;\n  &lt;div class=\"actions\"&gt;\n    &lt;Button type=\"button\" onclick={resetCrop}&gt;Reset&lt;/Button&gt;\n    &lt;Button type=\"submit\"&gt;Save photo&lt;/Button&gt;\n  &lt;/div&gt;\n&lt;/Form&gt;</code></pre>\n\n<p>Image cropper for a document scan:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ImageCropper label=\"Adjust the crop region around the document\"&gt;\n  &lt;canvas width=\"600\" height=\"800\" id=\"scan-crop\"&gt;&lt;/canvas&gt;\n&lt;/ImageCropper&gt;\n&lt;p&gt;Drag the corners to frame the document before saving.&lt;/p&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible description of the image cropper via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the image and crop overlay surface (image, canvas, SVG, or cropping-library output)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None are baked in -- this component is a passive container. Pointer- and keyboard-based crop interactions are handled by the consumer-provided overlay surface.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"application\"</code> -- indicates a complex widget with custom pointer interactions, informing assistive technologies to pass keyboard events through to the application</li>\n<li><code>aria-label</code> -- provides an accessible description of the image cropper purpose</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when a user must frame, crop, or resize an image before saving or uploading it, such as avatar editors and media workflows.</li>\n<li>Use when a fixed aspect ratio or focal region needs to be selected from a larger image.</li>\n<li>Use in content management and document-scanning flows where a region of an image must be isolated.</li>\n<li>Use when a drag-to-frame experience is more intuitive than numeric crop inputs.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simply selecting and previewing a file -- use ImageFileInput.</li>\n<li>Do not use for capturing a handwritten signature -- use SignaturePad.</li>\n<li>Do not use for displaying an image without editing -- use Image.</li>\n<li>Do not use for picking a colour from an image -- use ColorRadioGroup.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic container with <code>role=\"application\"</code> and <code>aria-label</code> for complex pointer interactions. The consumer provides the actual image, crop overlay, resize handles, and cropping logic (HTML/canvas/SVG or a third-party library) as children, along with all visual styling, gesture handling, and the resulting cropped-image output.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with an <code>.image-cropper</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>image-cropper</code></li>\n<li>Verify <code>role=\"application\"</code> is present</li>\n<li>Verify the <code>aria-label</code> attribute reflects the <code>label</code> prop</li>\n<li>Verify pass-through attributes are applied to the root</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Show a clear crop boundary, dimmed overlay outside the selection, and visible resize handles. Communicate any fixed aspect ratio and provide reset and zoom controls alongside the cropper.</li>\n<li><strong>Developers</strong>: Emit the cropped result as a canvas, blob, or data URL. Offer keyboard-accessible controls for moving and resizing the crop region, and respect the source image's intrinsic dimensions when exporting.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"application\"</code> to indicate complex widget behavior requiring pointer interaction</li>\n<li>Requires an <code>aria-label</code> describing the cropping purpose for accessibility</li>\n<li>Consumers provide the actual image and crop overlay UI (image, canvas, SVG handles, etc.) as children</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>image-file-input</code> — an input for selecting image files with preview</li>\n<li><code>image</code> — an image element with alt text</li>\n<li><code>signature-pad</code> — a drawing area for capturing a handwritten signature</li>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA application Role: https://www.w3.org/TR/wai-aria-1.2/#application</li>\n<li>Origin UI Angular — Cropper: https://www.originui-ng.com/</li>\n<li>MDN Canvas API: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"image-cropper\" role=\"img\" aria-label=\"Crop image\" style=\"position:relative;width:200px;height:120px;border:1px solid #d1d5db;background:#e5e7eb;display:flex;align-items:center;justify-content:center;color:#666;\"><span>Image</span><span style=\"position:absolute;inset:16px;border:2px dashed #005eb8;\"></span></div>";
  const svelteSource: string = "// In your Svelte component:\nimport ImageCropper from \"lily-design-system-svelte-headless/components/ImageCropper/ImageCropper.svelte\";\n\n<ImageCropper>\n  <!-- content -->\n</ImageCropper>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ImageCropper from \"./ImageCropper.svelte\";\n  const start = { x: 10, y: 15, width: 70, height: 60 };\n  let crop = $state({ ...start });\n  const instructions = $props.id();\n<\/script>\n\n<p id={instructions}>Use the arrow keys to move. Hold Alt to resize or Shift for larger steps.</p>\n<ImageCropper\n  label=\"Crop diagram\"\n  {crop}\n  onCropChange={(next) => (crop = next)}\n  aria-describedby={instructions}\n>\n  <svg\n    width=\"240\"\n    height=\"240\"\n    viewBox=\"0 0 100 100\"\n    role=\"img\"\n    aria-label=\"Circular mark on the preview\"\n  >\n    <circle\n      cx=\"45\"\n      cy=\"45\"\n      r=\"20\"\n      fill=\"currentColor\"\n    />\n    <rect\n      x={crop.x}\n      y={crop.y}\n      width={crop.width}\n      height={crop.height}\n      stroke=\"currentColor\"\n      fill=\"none\"\n    />\n  </svg>\n</ImageCropper>\n<output>Left {crop.x}%, top {crop.y}%, width {crop.width}%, height {crop.height}%</output>\n<button\n  type=\"button\"\n  onclick={() => (crop = { ...start })}>Reset crop</button\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Image Cropper — Lily Design System</title>
  <meta name="description" content="An image cropper provides a headless container for cropping and resizing an image to a selected region, typically using mouse, touch, or stylus input to move..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/image-cropper/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: image-cropper</li>
      <li>PascalCase: ImageCropper</li>
      <li>Description: a container for cropping and resizing an image to a selected region</li>
      <li>Purpose: Lets people choose the part of an image to keep.</li>
      <li>Status: experimental — recent catalog addition with the least accumulated depth; contract may still move</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .image-cropper</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="application"</code> -- indicates a complex widget with custom pointer interactions, informing assistive technologies to pass keyboard events through to the application</li>
      <li><code>aria-label</code> -- provides an accessible description of the image cropper purpose</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowLeft, ArrowRight, ArrowUp, ArrowDown: Move the crop rectangle. They are physical, since they move a rectangle over an image, not text, so right-to-left does not swap them</li>
      <li>Alt+arrows: Resize it</li>
      <li>Shift: Ten steps at a time</li>
      <li>Home, End: Jump along the row</li>
      <li>A key on a control inside it stays that control's</li>
    </ul>
    <p>The rectangle is <code>&#123; x, y, width, height &#125;</code> in percent, and stays inside the image. Each change writes <code>data-crop-x</code>, <code>-y</code>, <code>-width</code>, <code>-height</code> and <code>--crop-x</code>, <code>-y</code>, <code>-width</code>, <code>-height</code>, and reports the rectangle. Dragging, drawing the overlay, and announcing the position in the consumer's words are the consumer's. From <code>shared/widget-keys.ts</code>, held to the <code>cropper</code> contract.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible description of the image cropper via <code>aria-label</code></li>
      <li><code>crop</code>: <code>&#123; x, y, width, height &#125;</code>, optional -- where the rectangle starts, in percent; default the whole image</li>
      <li><code>onCropChange</code>: function, optional -- called with each new rectangle</li>
      <li><code>children</code>: slot (required) -- the image and crop overlay surface (image, canvas, SVG, or cropping-library output)</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
