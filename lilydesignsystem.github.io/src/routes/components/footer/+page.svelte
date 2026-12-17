<script lang="ts">
  const intro: string = "<h1>Footer</h1>\n\n<p>A footer is a semantic page landmark located at the bottom of a web page or section, typically used to provide secondary navigation, legal information, contact details, and links to important but less prominent content like privacy policies, terms of service, or social media profiles.</p>\n\n<p>The component uses the native <code>&lt;footer&gt;</code> element, which is automatically recognized by assistive technologies as the <code>contentinfo</code> landmark role. An optional <code>aria-label</code> can distinguish multiple footers on the same page (e.g., a page footer vs. a section footer).</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Footer&gt;\n  &lt;nav aria-label=\"Support links\"&gt;\n    &lt;ul&gt;\n      &lt;li&gt;&lt;a href=\"/accessibility\"&gt;Accessibility statement&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/contact\"&gt;Contact us&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/cookies\"&gt;Cookies&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/privacy\"&gt;Privacy policy&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/terms\"&gt;Terms and conditions&lt;/a&gt;&lt;/li&gt;\n    &lt;/ul&gt;\n  &lt;/nav&gt;\n  &lt;p&gt;&amp;copy; NHS England&lt;/p&gt;\n&lt;/Footer&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (default: undefined) -- optional accessible name via <code>aria-label</code>, useful when multiple footers exist</li>\n<li><code>children</code>: slot (required) -- footer content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard interactions are determined by the consumer-provided child elements.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>contentinfo</code> landmark role -- provided natively by the <code>&lt;footer&gt;</code> element, allowing screen reader users to navigate directly to the footer</li>\n<li><code>aria-label</code> -- optional accessible name to distinguish this footer from others on the page</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use at the bottom of every page of your website or service to provide essential meta-navigation.</li>\n<li>Use to include links to: accessibility statement, contact details, cookies policy, privacy policy, and terms and conditions.</li>\n<li>Use to display copyright or organisational information.</li>\n<li>Use with a consistent set of links across all pages so users always know where to find help.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use within a mobile app -- use the app's native navigation patterns instead.</li>\n<li>Do not use for primary navigation -- use Header or NavigationMenu for main site navigation.</li>\n<li>Do not use for page-specific actions -- Footer is for site-wide meta links only.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic <code>&lt;footer&gt;</code> element that automatically exposes the <code>contentinfo</code> landmark role to assistive technologies. The consumer provides all visual styling including layout, colors, typography, and spacing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.footer</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;footer&gt;</code> element with class <code>footer</code></li>\n<li>Verify aria-label` -- optional accessible name to distinguish this footer from others on the page</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep footer content organized with clear groupings (e.g., navigation links, legal text, social links). Use a visually distinct background to separate the footer from main content.</li>\n<li><strong>Developers</strong>: When multiple footers exist on a page, provide the <code>label</code> prop to help screen reader users distinguish between them.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a semantic <code>&lt;footer&gt;</code> element, which provides the <code>contentinfo</code> landmark role</li>\n<li>Supports an optional <code>aria-label</code> for distinguishing multiple footers on the same page</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;footer&gt;</code> element for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>header</code> — a page or section header area</li>\n<li><code>grail-layout-bottom-footer</code> — grail layout bottom footer full width with &lt;footer&gt; tag</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/footer\">MDN footer element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<footer class=\"footer\" aria-label=\"Page footer\"><p>© 2026 Lily Design System</p></footer>";
  const svelteSource: string = "// In your Svelte component:\nimport Footer from \"lily-design-system-svelte-headless/components/Footer/Footer.svelte\";\n\n<Footer>\n  <!-- content -->\n</Footer>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Footer from \"./Footer.svelte\";\n<\/script>\n\n<Footer label=\"Site footer\">\n  <p>Copyright 2026</p>\n</Footer>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Footer — Lily Design System</title>
  <meta name="description" content="A footer is a semantic page landmark located at the bottom of a web page or section, typically used to provide secondary navigation, legal information, contact details, and links to important but l..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/footer/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: footer</li>
      <li>PascalCase: Footer</li>
      <li>Description: a page or section footer area</li>
      <li>Purpose: Closes a page or section with its contact, legal and related links.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;footer&gt;</li>
      <li>CSS class: .footer</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>contentinfo</code> landmark role -- provided natively by the <code>&lt;footer&gt;</code> element, allowing screen reader users to navigate directly to the footer</li>
      <li><code>aria-label</code> -- optional accessible name to distinguish this footer from others on the page</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (default: undefined) -- optional accessible name via <code>aria-label</code>, useful when multiple footers exist</li>
      <li><code>children</code>: slot (required) -- footer content</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/footer/sticky-footer.html">Footer: a sticky footer with notices and a form&#x27;s actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sidebar/app-shell.html">Sidebar: an app shell with navigation, a drawer and complementary content</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
