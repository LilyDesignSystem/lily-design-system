<script lang="ts">
  const intro: string = "<h1>MockupBrowser</h1>\n\n<p>A mockup browser is a decorative container that visually resembles a web browser, used to frame content in documentation, demos, or marketing pages. It provides a recognizable browser chrome around the contained content.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> and <code>aria-label</code> to present the mockup as a decorative image to assistive technologies.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic browser mockup with a screenshot:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupBrowser label=\"Example website homepage\"&gt;\n  &lt;Image src=\"homepage.png\" alt=\"Homepage screenshot\" /&gt;\n&lt;/MockupBrowser&gt;</code></pre>\n\n<p>Browser mockup with live HTML content for a documentation demo:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupBrowser label=\"Login page preview\"&gt;\n  &lt;div class=\"demo-page\"&gt;\n    &lt;h1&gt;Welcome back&lt;/h1&gt;\n    &lt;form&gt;\n      &lt;label for=\"email\"&gt;Email&lt;/label&gt;\n      &lt;input type=\"email\" id=\"email\" placeholder=\"you@example.com\" /&gt;\n      &lt;button type=\"submit\"&gt;Sign in&lt;/button&gt;\n    &lt;/form&gt;\n  &lt;/div&gt;\n&lt;/MockupBrowser&gt;</code></pre>\n\n<p>Browser mockup in a marketing comparison layout:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;div class=\"comparison-grid\"&gt;\n  &lt;MockupBrowser label=\"Dashboard before redesign\"&gt;\n    &lt;Image src=\"dashboard-before.png\" alt=\"Dashboard before redesign\" /&gt;\n  &lt;/MockupBrowser&gt;\n  &lt;MockupBrowser label=\"Dashboard after redesign\"&gt;\n    &lt;Image src=\"dashboard-after.png\" alt=\"Dashboard after redesign\" /&gt;\n  &lt;/MockupBrowser&gt;\n&lt;/div&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label describing the mockup content</li>\n<li><code>children</code>: slot (required) -- the content displayed inside the browser mockup</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- mockups are decorative, not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- presents the mockup as a single image to assistive technologies</li>\n<li><code>aria-label</code> -- describes the mockup content for screen readers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to present website designs, screenshots, or interactive demos within a recognizable browser frame.</li>\n<li>Use in documentation pages to show how a web application looks in context.</li>\n<li>Use in marketing or portfolio pages to frame web content professionally.</li>\n<li>Use in design system showcases to display component examples in a browser context.</li>\n<li>Use in tutorials or walkthroughs where a browser frame helps orient the reader.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for functional browser embedding -- use an iframe or web view instead.</li>\n<li>Do not use for terminal or CLI output -- use MockupShell instead.</li>\n<li>Do not use for desktop application screenshots -- use MockupWindow instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> and <code>aria-label</code> for accessible decorative presentation, with zero visual styling. The consumer is responsible for all CSS including browser chrome appearance, address bar, window buttons, frame border, and content area sizing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.mockup-browser</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>mockup-browser</code></li>\n<li>Verify <code>role=\"img\"</code> is present</li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify child content is rendered</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include recognizable browser elements (address bar, close/minimize/maximize buttons) for clear identification. Use consistent mockup sizing across the page.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop so screen readers can convey the mockup's purpose.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> for decorative presentation</li>\n<li><code>aria-label</code> describes the mockup content for screen readers</li>\n<li>Contains a slot for the browser content area</li>\n<li>Consumer styles the browser chrome (address bar, buttons, frame)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>mockup-laptop</code> — a box area that looks like a laptop computer</li>\n<li><code>mockup-phone-landscape</code> — a box area that looks like a mobile phone in landscape orientation</li>\n<li><code>mockup-phone-portrait</code> — a box area that looks like a mobile phone</li>\n<li><code>mockup-shell</code> — a box area that looks like a terminal shell</li>\n<li><code>mockup-tablet-landscape</code> — a box area that looks like a tablet computer in landscape mode</li>\n<li><code>mockup-tablet-portrait</code> — a box area that looks like a tablet computer in portrait mode</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div\">MDN div element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"mockup-browser\" role=\"img\" aria-label=\"a box area that looks like a web browser\"><div style=\"padding:1rem;background:#f3f4f6;border:2px solid #d1d5db;border-radius:8px;text-align:center;min-height:100px;\">MockupBrowser Preview</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport MockupBrowser from \"lily-design-system-svelte-headless/components/MockupBrowser/MockupBrowser.svelte\";\n\n<MockupBrowser>\n  <!-- content -->\n</MockupBrowser>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MockupBrowser from \"./MockupBrowser.svelte\";\n<\/script>\n\n<MockupBrowser label=\"Search results for libraries\"\n  ><span>Search results for libraries</span></MockupBrowser\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>MockupBrowser — Lily Design System</title>
  <meta name="description" content="A mockup browser is a decorative container that visually resembles a web browser, used to frame content in documentation, demos, or marketing pages. It provides a recognizable browser chrome around..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/mockup-browser/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: mockup-browser</li>
      <li>PascalCase: MockupBrowser</li>
      <li>Description: a box area that looks like a web browser</li>
      <li>Purpose: Frames content inside a drawing of a browser window, for documentation and demos.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .mockup-browser</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- presents the mockup as a single image to assistive technologies</li>
      <li><code>aria-label</code> -- describes the mockup content for screen readers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- mockups are decorative, not interactive</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label describing the mockup content</li>
      <li><code>children</code>: slot (required) -- the content displayed inside the browser mockup</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
