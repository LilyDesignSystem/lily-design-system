<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>LightboxDialog</h1>\n<p>LightboxDialog is a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;button\n  type=&quot;button&quot;\n  onclick={() =&gt; (open = true)}\n&gt;\n  &lt;img\n    src={photos[index].thumb}\n    alt={photos[index].alt}\n  /&gt;\n&lt;/button&gt;\n\n&lt;LightboxDialog\n  bind:open\n  label={`${photos[index].alt}, photo ${index + 1} of ${photos.length}`}\n  closeLabel=&quot;Close&quot;\n  previousLabel=&quot;Previous photo&quot;\n  nextLabel=&quot;Next photo&quot;\n  onPrevious={() =&gt; (index = (index + photos.length - 1) % photos.length)}\n  onNext={() =&gt; (index = (index + 1) % photos.length)}\n&gt;\n  &lt;img\n    src={photos[index].src}\n    alt={photos[index].alt}\n  /&gt;\n  {#snippet caption()}{photos[index].caption}{/snippet}\n&lt;/LightboxDialog&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- the dialog&#39;s name, such as &quot;Harbour at dawn, photo 3 of 12&quot;</li>\n<li><code>closeLabel</code>: string (required) -- the close button&#39;s text, such as &quot;Close&quot;</li>\n<li><code>open</code>: boolean (default: false, bindable) -- the dialog is open. Web Components: the <code>open</code> attribute. Angular: <code>[(open)]</code>. Blazor: <code>@bind-Open</code></li>\n<li><code>previousLabel</code>: string (optional) -- a previous button with this text, and ArrowLeft (ArrowRight in right-to-left), call <code>onPrevious</code></li>\n<li><code>nextLabel</code>: string (optional) -- a next button with this text, and ArrowRight (ArrowLeft in right-to-left), call <code>onNext</code></li>\n<li><code>onPrevious</code>, <code>onNext</code>: callbacks (optional) -- show the previous or next picture by changing the children and <code>label</code>. Web Components and HTML: <code>previous</code> and <code>next</code> events. Angular: <code>previous</code> and <code>next</code> outputs. Blazor: <code>OnPrevious</code> and <code>OnNext</code></li>\n<li><code>children</code>: slot (required) -- the picture, such as an <code>&lt;img alt&gt;</code> or a <code>picture</code></li>\n<li><code>caption</code>: slot (optional) -- the caption, in a <code>&lt;figcaption&gt;</code>. Web Components: a child with the <code>caption</code> attribute. Angular: <code>[caption]</code>. Nunjucks: <code>captionHtml</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;dialog&gt;</code></li>\n<li>Closing (fixed): the close button and Escape close it and set <code>open</code> to false; a click outside does not, unless the consumer passes <code>closedby=&quot;any&quot;</code>.</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab and Shift+Tab: move between the close, previous and next buttons; focus stays in the dialog</li>\n<li>Escape: close; focus returns to the element that opened it</li>\n<li>ArrowLeft and ArrowRight: the previous and next picture, swapped in right-to-left; Alt, Ctrl and Meta arrows are left to the browser</li>\n<li>Enter or Space on a button: close, previous or next</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code>, named by <code>label</code>, with <code>aria-modal=&quot;true&quot;</code>: the page behind is inert</li>\n<li>The picture is the consumer&#39;s, with its own text alternative; the caption is a <code>&lt;figcaption&gt;</code> in a <code>&lt;figure&gt;</code></li>\n<li>The close button comes first, so it takes focus when the dialog opens</li>\n<li>Changing <code>label</code> with the picture tells a screen reader which picture is shown</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>A picture whose detail matters, shown small on the page: a gallery, a product photo, a diagram, a scan.</li>\n<li><strong>Prominence:</strong> a modal, like <code>dialog</code>: only ever opened by the person.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>A picture that is readable where it is: show it at that size, with <code>figure</code> or <code>picture</code>.</li>\n<li>A slideshow on the page itself: use <code>carousel</code>.</li>\n<li><strong>Misuse:</strong> opening a lightbox by itself, or putting a form or a long text in one; use <code>dialog</code> for those.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;dialog&gt;</code>. It ships no CSS, no picture and no text.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.lightbox-dialog</code>, <code>.lightbox-dialog::backdrop</code>, <code>.lightbox-dialog-close</code>, <code>.lightbox-dialog-figure</code>, <code>.lightbox-dialog-caption</code>, <code>.lightbox-dialog-previous</code>, <code>.lightbox-dialog-next</code>. Fit the picture with <code>max-inline-size: 100%</code> and <code>max-block-size</code> in <code>dvh</code>, keeping its ratio.</p>\n<h2>Testing</h2>\n<ul>\n<li>A modal <code>&lt;dialog&gt;</code> named by <code>label</code>, with the close button first</li>\n<li>Close and Escape close it; previous and next, and the arrows, call their callbacks; right-to-left swaps the arrows</li>\n<li>No previous or next button without its label; modifier arrows are ignored</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>No zoom, pan or swipe: a large picture can scroll inside the dialog in the consumer&#39;s CSS, and the browser&#39;s own zoom still works.</li>\n<li>At the first or last picture, wrap round or leave out <code>previousLabel</code> or <code>nextLabel</code>. Never disable the button that has focus, which would lose it.</li>\n</ul>\n<h3>Disabled controls</h3>\n<p>The close, previous and next buttons are never disabled. Leave a button out instead of disabling it.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>WAI-ARIA Authoring Practices, Dialog (Modal) Pattern: <a href=\"https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/\">https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders, while open, a <code>&lt;dialog&gt;</code> holding <code>lightbox-dialog-close</code>, a <code>lightbox-dialog-figure</code> with the picture and an optional <code>lightbox-dialog-caption</code>, then optional <code>lightbox-dialog-previous</code> and <code>lightbox-dialog-next</code> buttons</li>\n<li>Opens with <code>showModal()</code>: the page behind is inert, Tab stays inside, Escape closes, and focus returns to the opener</li>\n<li>Previous and next only report; the consumer swaps the picture and the label, and decides whether to wrap round at the ends</li>\n<li>Loads, zooms and pans nothing: the consumer supplies the full-size picture</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<button type=\"button\" commandfor=\"demo-lightbox\" command=\"show-modal\">Open the picture</button><dialog class=\"lightbox-dialog\" id=\"demo-lightbox\" aria-label=\"Harbour at dawn, photo 1 of 3\" aria-modal=\"true\" tabindex=\"-1\"><button type=\"button\" class=\"lightbox-dialog-close\" commandfor=\"demo-lightbox\" command=\"close\">Close</button><figure class=\"lightbox-dialog-figure\"><svg role=\"img\" aria-label=\"Harbour at dawn\" viewBox=\"0 0 160 90\" width=\"480\" height=\"270\"><rect width=\"160\" height=\"90\" fill=\"currentColor\" opacity=\"0.15\"></rect><path d=\"M0 70 Q40 55 80 70 T160 70 V90 H0 Z\" fill=\"currentColor\" opacity=\"0.4\"></path></svg><figcaption class=\"lightbox-dialog-caption\">Boats moored in the harbour at dawn.</figcaption></figure></dialog>";
  const svelteSource: string = "// In your Svelte component:\nimport LightboxDialog from \"lily-design-system-svelte-headless/components/LightboxDialog/LightboxDialog.svelte\";\n\n<LightboxDialog>\n  <!-- content -->\n</LightboxDialog>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import LightboxDialog from \"./LightboxDialog.svelte\";\n  let open = $state(false);\n  let index = $state(0);\n  const photos = [\n    { thumb: \"/lake-small.jpg\", src: \"/lake.jpg\", alt: \"A lake at sunrise\", caption: \"Morning\" },\n    { thumb: \"/hill-small.jpg\", src: \"/hill.jpg\", alt: \"A hillside at sunset\", caption: \"Evening\" },\n  ];\n<\/script>\n\n<button\n  type=\"button\"\n  onclick={() => (open = true)}\n>\n  <img\n    src={photos[index].thumb}\n    alt={photos[index].alt}\n  />\n</button>\n\n<LightboxDialog\n  bind:open\n  label={`${photos[index].alt}, photo ${index + 1} of ${photos.length}`}\n  closeLabel=\"Close\"\n  previousLabel=\"Previous photo\"\n  nextLabel=\"Next photo\"\n  onPrevious={() => (index = (index + photos.length - 1) % photos.length)}\n  onNext={() => (index = (index + 1) % photos.length)}\n>\n  <img\n    src={photos[index].src}\n    alt={photos[index].alt}\n  />\n  {#snippet caption()}{photos[index].caption}{/snippet}\n</LightboxDialog>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>LightboxDialog — Lily Design System</title>
  <meta name="description" content="LightboxDialog is a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/lightbox-dialog/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: lightbox-dialog</li>
      <li>PascalCase: LightboxDialog</li>
      <li>Description: a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery</li>
      <li>Purpose: Shows one picture at full size over the page, with a way to close it and, for a gallery, to move to the previous and next picture.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .lightbox-dialog</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>A native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code>, named by <code>label</code>, with <code>aria-modal="true"</code>: the page behind is inert</li>
      <li>The picture is the consumer's, with its own text alternative; the caption is a <code>&lt;figcaption&gt;</code> in a <code>&lt;figure&gt;</code></li>
      <li>The close button comes first, so it takes focus when the dialog opens</li>
      <li>Changing <code>label</code> with the picture tells a screen reader which picture is shown</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab and Shift+Tab: move between the close, previous and next buttons; focus stays in the dialog</li>
      <li>Escape: close; focus returns to the element that opened it</li>
      <li>ArrowLeft and ArrowRight: the previous and next picture, swapped in right-to-left; Alt, Ctrl and Meta arrows are left to the browser</li>
      <li>Enter or Space on a button: close, previous or next</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the dialog's name, such as "Harbour at dawn, photo 3 of 12"</li>
      <li><code>closeLabel</code>: string (required) -- the close button's text, such as "Close"</li>
      <li><code>open</code>: boolean (default: false, bindable) -- the dialog is open. Web Components: the <code>open</code> attribute. Angular: <code>[(open)]</code>. Blazor: <code>@bind-Open</code></li>
      <li><code>previousLabel</code>: string (optional) -- a previous button with this text, and ArrowLeft (ArrowRight in right-to-left), call <code>onPrevious</code></li>
      <li><code>nextLabel</code>: string (optional) -- a next button with this text, and ArrowRight (ArrowLeft in right-to-left), call <code>onNext</code></li>
      <li><code>onPrevious</code>, <code>onNext</code>: callbacks (optional) -- show the previous or next picture by changing the children and <code>label</code>. Web Components and HTML: <code>previous</code> and <code>next</code> events. Angular: <code>previous</code> and <code>next</code> outputs. Blazor: <code>OnPrevious</code> and <code>OnNext</code></li>
      <li><code>children</code>: slot (required) -- the picture, such as an <code>&lt;img alt&gt;</code> or a <code>picture</code></li>
      <li><code>caption</code>: slot (optional) -- the caption, in a <code>&lt;figcaption&gt;</code>. Web Components: a child with the <code>caption</code> attribute. Angular: <code>[caption]</code>. Nunjucks: <code>captionHtml</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;dialog&gt;</code></li>
      <li>Closing (fixed): the close button and Escape close it and set <code>open</code> to false; a click outside does not, unless the consumer passes <code>closedby="any"</code>.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
