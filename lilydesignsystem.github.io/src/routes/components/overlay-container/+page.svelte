<script lang="ts">
  const intro: string = "<h1>Overlay Container</h1>\n\n<p>An overlay container is a full-viewport backdrop element that sits behind modal dialogs, drawers, and sheets. It exposes an <code>open</code> state, forwards a backdrop-click handler, and toggles <code>aria-hidden</code> and the native <code>hidden</code> attribute so that assistive technology and keyboard focus behave correctly when the overlay is dismissed.</p>\n\n<p>Use it as the structural backdrop layer underneath any modal surface (Dialog, AlertDialog, Drawer, Sheet) where clicking the backdrop should close the overlay or where a darkened scrim is required.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Backdrop wrapping a dialog:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;OverlayContainer open={isOpen} onclick={close} label=\"Modal backdrop\"&gt;\n  &lt;Dialog open={isOpen}&gt;...&lt;/Dialog&gt;\n&lt;/OverlayContainer&gt;</code></pre>\n\n<p>Closed by default:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;OverlayContainer&gt;\n  &lt;Sheet&gt;...&lt;/Sheet&gt;\n&lt;/OverlayContainer&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>open</code>: boolean (default: false) -- whether the overlay is visible</li>\n<li><code>label</code>: string (optional) -- aria-label</li>\n<li><code>onclick</code> / <code>onClick</code>: callback (optional) -- click handler (typically backdrop-close)</li>\n<li><code>children</code>: slot -- overlay content (typically a dialog or sheet)</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None on the backdrop itself</li>\n<li>The dialog or sheet inside manages focus trap, Escape-to-close, and other modal keyboard behavior</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"presentation\"</code> so the backdrop has no implicit semantics</li>\n<li><code>aria-hidden={!open}</code> keeps the closed backdrop out of the accessibility tree</li>\n<li>The actual modal surface inside should carry <code>role=\"dialog\"</code> (or <code>role=\"alertdialog\"</code>) and <code>aria-modal</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as the backdrop layer behind a Dialog, AlertDialog, Drawer, Sheet, or other modal surface.</li>\n<li>Use when clicking outside the modal should dismiss it.</li>\n<li>Use when a visual scrim is needed to dim the rest of the page.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as the modal itself — wrap a Dialog or similar component as a child.</li>\n<li>Do not use for non-modal popovers or tooltips (use Popover, Tooltip).</li>\n<li>Do not rely on it to trap focus — focus trapping is the dialog's job.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Provides only the open/close visibility plumbing, ARIA wiring, and click handler forwarding. The backdrop color, blur, transition, and pointer-events are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets <code>.overlay-container[data-open=\"true\"]</code> to apply background color, opacity, and transitions. The default closed state is fully removed from layout via the native <code>hidden</code> attribute.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>overlay-container</code></li>\n<li>Verify <code>role=\"presentation\"</code> is applied</li>\n<li>Verify <code>data-open</code> matches the <code>open</code> prop value</li>\n<li>Verify <code>aria-hidden</code> equals <code>!open</code></li>\n<li>Verify the <code>hidden</code> attribute is applied when <code>open</code> is false</li>\n<li>Verify the click handler fires on click</li>\n<li>Verify children content is rendered</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: A scrim should reduce content contrast just enough to focus the user on the modal — typically 40–60% black at low opacity. Avoid full opacity which hides context entirely.</li>\n<li><strong>Developers</strong>: Pair the OverlayContainer with a focus-trapping Dialog inside. Hook the backdrop click only when the underlying dialog is dismissible — destructive flows should not close on backdrop click.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>class=\"overlay-container\"</code> and <code>role=\"presentation\"</code> because the actual modal child is the dialog</li>\n<li>Sets <code>data-open={open}</code> for consumer CSS hooks</li>\n<li>Sets <code>aria-hidden={!open}</code> so assistive technology ignores the backdrop when closed</li>\n<li>Applies the native <code>hidden</code> attribute when <code>open</code> is false so it is removed from the layout tree</li>\n<li>Forwards click events via <code>onclick</code> / <code>onClick</code> so the consumer can implement backdrop-close</li>\n<li>Provides no visual styling itself — the consumer applies background, blur, and pointer-events</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dialog</code> — a modal or non-modal dialog window</li>\n<li><code>drawer</code> — a panel that slides in from the edge of the screen</li>\n<li><code>sheet</code> — a panel that slides in from a screen edge as an overlay</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA dialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</li>\n<li>WAI-ARIA presentation role: https://www.w3.org/TR/wai-aria-1.2/#presentation</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"overlay-container\" style=\"color: #000\" aria-label=\"a full-viewport overlay backdrop for modals and sheets\">OverlayContainer</div>";
  const svelteSource: string = "// In your Svelte component:\nimport OverlayContainer from \"lily-design-system-svelte-headless/components/OverlayContainer/OverlayContainer.svelte\";\n\n<OverlayContainer>\n  <!-- content -->\n</OverlayContainer>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import OverlayContainer from \"./OverlayContainer.svelte\";\n  let open = $state(true);\n  let saved = $state(false);\n<\/script>\n\n<OverlayContainer\n  {open}\n  onclick={(event) => {\n    if (!event.defaultPrevented && event.target === event.currentTarget) open = false;\n  }}\n>\n  <div\n    role=\"dialog\"\n    aria-label=\"Draft\"\n  >\n    <button\n      type=\"button\"\n      onclick={() => (saved = true)}>Save draft</button\n    >\n    {#if saved}<p>Draft saved</p>{/if}\n    <button\n      type=\"button\"\n      onclick={() => (open = false)}>Close</button\n    >\n  </div>\n</OverlayContainer>\n{#if !open}<button\n    type=\"button\"\n    onclick={() => (open = true)}>Reopen draft</button\n  >{/if}\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Overlay Container — Lily Design System</title>
  <meta name="description" content="An overlay container is a full-viewport backdrop element that sits behind modal dialogs, drawers, and sheets. It exposes an open state, forwards a backdrop-click handler, and toggles aria-hidden an..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/overlay-container/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: overlay-container</li>
      <li>PascalCase: OverlayContainer</li>
      <li>Description: a full-viewport overlay backdrop for modals and sheets</li>
      <li>Purpose: Dims the page behind a modal dialog, drawer or sheet.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .overlay-container</li>
      <li>Interactive: yes (forwards backdrop-click)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="presentation"</code></li>
      <li><code>aria-hidden=&#123;!open&#125;</code></li>
      <li>Modal child carries role="dialog" / aria-modal — not this container</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None on backdrop itself</li>
      <li>Modal child manages focus trap and Escape</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>open</code>: boolean (default: false)</li>
      <li><code>label</code>: string (optional) -- aria-label</li>
      <li><code>onclick</code> / <code>onClick</code>: callback (optional)</li>
      <li><code>children</code>: slot -- overlay content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
