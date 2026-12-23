<script lang="ts">
  const intro: string = "<h1>Mockup Phone</h1>\n\n<p>A mockup phone is a box area that looks like a mobile phone. It provides a visual frame that mimics a phone device, allowing designers and developers to showcase mobile content, app screenshots, or responsive designs within a realistic phone-shaped container.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element as the phone frame container. The consumer provides the phone screen content as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic phone mockup:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupPhonePortrait label=\"Phone showing app home screen\"&gt;\n  &lt;img src=\"screenshot.png\" alt=\"App home screen\" /&gt;\n&lt;/MockupPhonePortrait&gt;</code></pre>\n\n<p>Phone mockup with live content:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupPhonePortrait label=\"Phone showing login form\"&gt;\n  &lt;form&gt;\n    &lt;label for=\"email\"&gt;Email&lt;/label&gt;\n    &lt;input type=\"email\" id=\"email\" /&gt;\n    &lt;button type=\"submit\"&gt;Sign In&lt;/button&gt;\n  &lt;/form&gt;\n&lt;/MockupPhonePortrait&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the phone mockup (e.g., \"Phone showing app home screen\")</li>\n<li><code>children</code>: slot (required) -- content displayed within the phone screen area</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus moves to interactive elements within the phone content</li>\n<li>(The phone frame itself is not interactive; keyboard interactions depend on the content within)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> with <code>aria-label</code> identifies the mockup as a phone frame representation</li>\n<li>Screen readers announce the label to describe the mockup context</li>\n<li>Interactive content within the mockup remains fully accessible</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for showcasing mobile app designs, screenshots, or responsive layouts within a phone-shaped frame.</li>\n<li>Use in design documentation, marketing pages, or portfolio sites to present mobile content.</li>\n<li>Use in component libraries to demonstrate mobile-specific components.</li>\n<li>Use in app store listing previews or promotional materials.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for functional mobile previews -- test on real devices or browser device emulation instead.</li>\n<li>Do not use for tablet content -- use MockupTabletPortrait or MockupTabletLandscape instead.</li>\n<li>Do not use for desktop or browser content -- use MockupLaptop or MockupBrowser instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> and <code>aria-label</code> for the phone frame, with zero visual styling. The consumer is responsible for all CSS including the phone bezel shape, screen area, notch or camera cutout, rounded corners, aspect ratio, shadow, and responsive sizing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.mockup-phone-portrait</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>mockup-phone-portrait</code></li>\n<li>Verify <code>role=\"img\"</code> with <code>aria-label</code> for the phone frame</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Maintain a realistic phone aspect ratio (approximately 9:19.5 for modern smartphones). Include visual details like a bezel, notch, and rounded corners. Ensure the screen content area is clearly defined and the mockup scales well across viewport sizes.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop that explains what the phone mockup is showing. Ensure any interactive content inside the mockup remains keyboard accessible and does not trap focus.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> element as the phone frame container</li>\n<li><code>role=\"img\"</code> with <code>aria-label</code> identifies the mockup as a decorative phone frame</li>\n<li>Consumer provides the screen content as children</li>\n<li>The component provides semantic structure only; all phone visual styling (bezel, notch, rounded corners, screen area) is the consumer's responsibility</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;div&gt;</code> for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>mockup-browser</code> — a box area that looks like a web browser</li>\n<li><code>mockup-laptop</code> — a box area that looks like a laptop computer</li>\n<li><code>mockup-phone-landscape</code> — a box area that looks like a mobile phone in landscape orientation</li>\n<li><code>mockup-shell</code> — a box area that looks like a terminal shell</li>\n<li><code>mockup-tablet-landscape</code> — a box area that looks like a tablet computer in landscape mode</li>\n<li><code>mockup-tablet-portrait</code> — a box area that looks like a tablet computer in portrait mode</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA img Role: https://www.w3.org/TR/wai-aria-1.2/#img</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"mockup-phone-portrait\" role=\"img\" aria-label=\"a box area that looks like a mobile phone\"><div style=\"padding:1rem;background:#f3f4f6;border:2px solid #d1d5db;border-radius:8px;text-align:center;min-height:100px;\">MockupPhonePortrait Preview</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport MockupPhonePortrait from \"lily-design-system-svelte-headless/components/MockupPhonePortrait/MockupPhonePortrait.svelte\";\n\n<MockupPhonePortrait>\n  <!-- content -->\n</MockupPhonePortrait>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MockupPhonePortrait from \"./MockupPhonePortrait.svelte\";\n<\/script>\n\n<MockupPhonePortrait label=\"Booking confirmed for Friday\"\n  ><span>Booking confirmed for Friday</span></MockupPhonePortrait\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Mockup Phone — Lily Design System</title>
  <meta name="description" content="A mockup phone is a box area that looks like a mobile phone. It provides a visual frame that mimics a phone device, allowing designers and developers to showcase mobile content, app screenshots, or..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/mockup-phone-portrait/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: mockup-phone-portrait</li>
      <li>PascalCase: MockupPhonePortrait</li>
      <li>Description: a box area that looks like a mobile phone</li>
      <li>Purpose: Frames content in a drawing of a phone, for documentation and demos.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .mockup-phone-portrait</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> with <code>aria-label</code> identifies the mockup as a phone frame representation</li>
      <li>Screen readers announce the label to describe the mockup context</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus moves to interactive elements within the phone content</li>
      <li>(The phone frame itself is not interactive)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing the phone mockup</li>
      <li><code>children</code>: slot (required) -- content displayed within the phone screen area</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
