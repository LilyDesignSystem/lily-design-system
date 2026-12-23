<script lang="ts">
  const intro: string = "<h1>Signature Pad</h1>\n\n<p>A signature pad provides a headless container for capturing handwritten signatures, typically using mouse, touch, or stylus input. Commonly used in contract signing workflows, consent forms, delivery confirmations, and legal document processing, the signature pad brings the familiar pen-on-paper signing experience to digital interfaces.</p>\n\n<p>The component serves as a semantic container that consumers populate with their preferred drawing implementation, whether HTML canvas, SVG paths, or a third-party signature library. It uses <code>role=\"application\"</code> to support complex pointer interactions, along with an accessible label describing the signing purpose.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic signature pad with a canvas:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SignaturePad label=\"Sign to accept terms\"&gt;\n  &lt;canvas width=\"400\" height=\"200\"&gt;&lt;/canvas&gt;\n&lt;/SignaturePad&gt;</code></pre>\n\n<p>Signature pad in a consent form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Patient consent\" onsubmit={handleConsent}&gt;\n  &lt;p&gt;I consent to the proposed treatment plan as described above.&lt;/p&gt;\n  &lt;Field label=\"Patient signature\" required&gt;\n    &lt;SignaturePad label=\"Patient signature\"&gt;\n      &lt;canvas width=\"500\" height=\"200\" id=\"patient-sig\"&gt;&lt;/canvas&gt;\n    &lt;/SignaturePad&gt;\n  &lt;/Field&gt;\n  &lt;Field label=\"Date\"&gt;\n    &lt;DateInput label=\"Date of signature\" value={signatureDate} required /&gt;\n  &lt;/Field&gt;\n  &lt;div class=\"actions\"&gt;\n    &lt;Button type=\"button\" onclick={clearSignature}&gt;Clear signature&lt;/Button&gt;\n    &lt;Button type=\"submit\"&gt;Submit consent&lt;/Button&gt;\n  &lt;/div&gt;\n&lt;/Form&gt;</code></pre>\n\n<p>Signature pad for a delivery confirmation:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SignaturePad label=\"Recipient signature for parcel delivery\"&gt;\n  &lt;canvas width=\"400\" height=\"150\" id=\"delivery-sig\"&gt;&lt;/canvas&gt;\n&lt;/SignaturePad&gt;\n&lt;p&gt;By signing, you confirm receipt of the package.&lt;/p&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible description of the signature field via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- drawing surface (canvas, SVG, or other input mechanism)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Pointer-based interactions are handled by the consumer-provided drawing surface.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"application\"</code> -- indicates a complex widget with custom pointer interactions, informing assistive technologies to pass keyboard events through to the application</li>\n<li><code>aria-label</code> -- provides an accessible description of the signature pad purpose</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when capturing a handwritten signature is required, such as for contracts, consent forms, delivery confirmations, or legal documents.</li>\n<li>Use when a pen-on-paper signing experience is needed in a digital interface.</li>\n<li>Use in clinical workflows where patient or clinician signatures are legally required.</li>\n<li>Use for parcel delivery confirmations where proof of receipt is needed.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when a checkbox agreement is sufficient -- use CheckboxInput for simple consent.</li>\n<li>Do not use for drawing or annotation -- build a custom canvas instead.</li>\n<li>Do not use when a typed name input would meet the legal requirement -- use TextInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic container with <code>role=\"application\"</code> and <code>aria-label</code> for complex pointer interactions. The consumer provides the actual drawing surface (HTML canvas, SVG, or third-party library) as children, along with all visual styling, stroke handling, and signature data capture.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.signature-pad</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;canvas&gt;</code> element with class <code>signature-pad</code></li>\n<li>Verify role=\"application\"` -- indicates a complex widget with custom pointer interactions, informing assistive technologies to pass keyboard events through to the application</li>\n<li>Verify aria-label` -- provides an accessible description of the signature pad purpose</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide a clear border and placeholder text (e.g., \"Sign here\") so users understand where to draw. Include a visible clear/reset button alongside the pad.</li>\n<li><strong>Developers</strong>: Offer a clear button to reset the signature and export the result as an image or data URL. Provide a keyboard-accessible alternative or fallback for users who cannot use pointer input.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"application\"</code> to indicate complex widget behavior requiring pointer interaction</li>\n<li>Requires an <code>aria-label</code> describing the signing purpose for accessibility</li>\n<li>Consumers provide the actual drawing surface (canvas, SVG, etc.) as children</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n<li><code>form</code> — a form element for collecting and submitting user data</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA application Role: https://www.w3.org/TR/wai-aria-1.2/#application</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"signature-pad\" role=\"group\" aria-label=\"Consent signature\" aria-describedby=\"signature-pad-demo-attestation\"><p class=\"signature-pad-attestation\" id=\"signature-pad-demo-attestation\">I confirm I have read and understood the information.</p><canvas class=\"signature-pad-canvas\" width=\"300\" height=\"100\" aria-hidden=\"true\"></canvas><p class=\"signature-pad-typed\"><label for=\"signature-pad-demo-typed\">Or type your full name</label> <input id=\"signature-pad-demo-typed\" type=\"text\" autocomplete=\"name\" name=\"signature\"></p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport SignaturePad from \"lily-design-system-svelte-headless/components/SignaturePad/SignaturePad.svelte\";\n\n<SignaturePad>\n  <!-- content -->\n</SignaturePad>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SignaturePad from \"./SignaturePad.svelte\";\n  let typedName = $state(\"\");\n<\/script>\n\n<form>\n  <SignaturePad\n    label=\"Receipt\"\n    attestation=\"I received the parcel.\"\n    typedNameLabel=\"Your full name\"\n    name=\"signer\"\n    bind:typedName\n  />\n  <button\n    type=\"reset\"\n    disabled={!typedName}>Clear</button\n  >\n</form>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Signature Pad — Lily Design System</title>
  <meta name="description" content="A signature pad provides a headless container for capturing handwritten signatures, typically using mouse, touch, or stylus input. Commonly used in contract signing workflows, consent forms, delive..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/signature-pad/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: signature-pad</li>
      <li>PascalCase: SignaturePad</li>
      <li>Description: a drawing area for capturing a handwritten signature</li>
      <li>Purpose: Captures a handwritten signature drawn with a finger or pen.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .signature-pad</li>
      <li>Interactive: yes (the typed-name field)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> -- names the whole signature</li>
      <li><code>aria-describedby</code> -- the attestation</li>
      <li>The typed-name field is a native <code>&lt;input&gt;</code> with a <code>&lt;label for&gt;</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab moves to the typed-name field; the consumer's drawing surface handles its own keys</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the group's accessible name via <code>aria-label</code></li>
      <li><code>attestation</code>: string (optional) -- what the signer confirms; shown first and the group's description</li>
      <li><code>typedNameLabel</code>: string (optional) -- adds the typed-name field with this label</li>
      <li><code>typedName</code>: string (optional, bindable) -- the typed name</li>
      <li><code>name</code>: string (optional) -- the typed-name field's form name</li>
      <li><code>outcome</code>: "signed" | "declined" | "unable" | "verbal" | "on-paper" | "pending" | "revoked" (optional) -- <code>data-outcome</code></li>
      <li><code>outcomeLabel</code>: string -- the outcome in the consumer's words; required with <code>outcome</code></li>
      <li><code>children</code>: slot (optional) -- drawing surface (canvas, SVG, or other input mechanism)</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
