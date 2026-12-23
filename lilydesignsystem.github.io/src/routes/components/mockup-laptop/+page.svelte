<script lang="ts">
  const intro: string = "<h1>MockupLaptop</h1>\n\n<p>A mockup laptop is a decorative container that visually resembles a laptop computer, used to frame content in documentation, demos, or marketing pages. It provides a recognizable laptop form factor around the contained content.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> and <code>aria-label</code> to present the mockup as a decorative image to assistive technologies.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic laptop mockup with a screenshot:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupLaptop label=\"Dashboard application\"&gt;\n  &lt;Image src=\"dashboard.png\" alt=\"Dashboard screenshot\" /&gt;\n&lt;/MockupLaptop&gt;</code></pre>\n\n<p>Laptop mockup for a product marketing section:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;section class=\"hero\"&gt;\n  &lt;h2&gt;Built for productivity&lt;/h2&gt;\n  &lt;MockupLaptop label=\"Project management application showing task board\"&gt;\n    &lt;Image src=\"taskboard.png\" alt=\"Task board with columns for To Do, In Progress, and Done\" /&gt;\n  &lt;/MockupLaptop&gt;\n&lt;/section&gt;</code></pre>\n\n<p>Laptop mockup with live embedded content:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MockupLaptop label=\"Spreadsheet editor preview\"&gt;\n  &lt;DataTable label=\"Q4 Revenue\"&gt;\n    &lt;DataTableHead&gt;\n      &lt;DataTableRow&gt;&lt;DataTableTD&gt;Month&lt;/DataTableTD&gt;&lt;DataTableTD&gt;Revenue&lt;/DataTableTD&gt;&lt;/DataTableRow&gt;\n    &lt;/DataTableHead&gt;\n    &lt;DataTableBody&gt;\n      &lt;DataTableRow&gt;&lt;DataTableTD&gt;October&lt;/DataTableTD&gt;&lt;DataTableTD&gt;$42,000&lt;/DataTableTD&gt;&lt;/DataTableRow&gt;\n      &lt;DataTableRow&gt;&lt;DataTableTD&gt;November&lt;/DataTableTD&gt;&lt;DataTableTD&gt;$48,500&lt;/DataTableTD&gt;&lt;/DataTableRow&gt;\n    &lt;/DataTableBody&gt;\n  &lt;/DataTable&gt;\n&lt;/MockupLaptop&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label describing the mockup content</li>\n<li><code>children</code>: slot (required) -- the content displayed inside the laptop screen</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- mockups are decorative, not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- presents the mockup as a single image to assistive technologies</li>\n<li><code>aria-label</code> -- describes the mockup content for screen readers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display desktop application designs or screenshots in a realistic laptop frame.</li>\n<li>Use in marketing or portfolio pages to present software products professionally.</li>\n<li>Use in case studies or presentations to show how an application looks on a laptop.</li>\n<li>Use in design documentation to demonstrate desktop-specific layouts and interactions.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for responsive design testing -- use actual responsive design tooling instead.</li>\n<li>Do not use for web-specific content that needs an address bar -- use MockupBrowser instead.</li>\n<li>Do not use for mobile content -- use MockupPhonePortrait instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> and <code>aria-label</code> for accessible decorative presentation, with zero visual styling. The consumer is responsible for all CSS including laptop frame appearance, screen bezel, keyboard area, and content area sizing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.mockup-laptop</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>mockup-laptop</code></li>\n<li>Verify <code>role=\"img\"</code> is present</li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify child content is rendered</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include recognizable laptop elements (screen bezel, keyboard hint) for clear identification. Maintain proper aspect ratio for the screen area.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop so screen readers can convey the mockup's purpose.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> for decorative presentation</li>\n<li><code>aria-label</code> describes the mockup content for screen readers</li>\n<li>Contains a slot for the laptop screen content area</li>\n<li>Consumer styles the laptop chrome (screen bezel, keyboard, trackpad)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>mockup-browser</code> — a box area that looks like a web browser</li>\n<li><code>mockup-phone-landscape</code> — a box area that looks like a mobile phone in landscape orientation</li>\n<li><code>mockup-phone-portrait</code> — a box area that looks like a mobile phone</li>\n<li><code>mockup-shell</code> — a box area that looks like a terminal shell</li>\n<li><code>mockup-tablet-landscape</code> — a box area that looks like a tablet computer in landscape mode</li>\n<li><code>mockup-tablet-portrait</code> — a box area that looks like a tablet computer in portrait mode</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div\">MDN div element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"mockup-laptop\" role=\"img\" aria-label=\"a box area that looks like a laptop computer\"><div style=\"padding:1rem;background:#f3f4f6;border:2px solid #d1d5db;border-radius:8px;text-align:center;min-height:100px;\">MockupLaptop Preview</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport MockupLaptop from \"lily-design-system-svelte-headless/components/MockupLaptop/MockupLaptop.svelte\";\n\n<MockupLaptop>\n  <!-- content -->\n</MockupLaptop>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MockupLaptop from \"./MockupLaptop.svelte\";\n<\/script>\n\n<MockupLaptop label=\"Course overview with three lessons\"\n  ><span>Course overview with three lessons</span></MockupLaptop\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>MockupLaptop — Lily Design System</title>
  <meta name="description" content="A mockup laptop is a decorative container that visually resembles a laptop computer, used to frame content in documentation, demos, or marketing pages. It provides a recognizable laptop form factor..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/mockup-laptop/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: mockup-laptop</li>
      <li>PascalCase: MockupLaptop</li>
      <li>Description: a box area that looks like a laptop computer</li>
      <li>Purpose: Frames content in a drawing of a laptop, for documentation and demos.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .mockup-laptop</li>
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
      <li><code>children</code>: slot (required) -- the content displayed inside the laptop screen</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
