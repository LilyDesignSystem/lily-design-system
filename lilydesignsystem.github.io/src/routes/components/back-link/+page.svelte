<script lang="ts">
  const intro: string = "<h1>Back Link</h1>\n\n<p>A back link is a navigational component that allows users to return to a previous page or step within an application. It renders as a semantic anchor (<code>&lt;a&gt;</code>) element with optional <code>aria-label</code> for enhanced screen reader context.</p>\n\n<p>Back links are especially important in mobile and multi-step interfaces, helping users maintain their sense of orientation and providing a clear, intuitive way to reverse navigation without relying solely on the browser's back button. Consumers add visual indicators (left arrow, chevron) via CSS or children content.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BackLink href=\"/registration/step-2\"&gt;Back&lt;/BackLink&gt;\n\n&lt;BackLink href=\"/application/personal-details\" label=\"Back to personal details\"&gt;\n  Back\n&lt;/BackLink&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>href</code>: string (required) -- the URL to navigate back to</li>\n<li><code>label</code>: string (optional, default: undefined) -- accessible label override via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the link text/content</li>\n<li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;a&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the link</li>\n<li>Enter: Activate the link (browser default)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>link</code> role from the <code>&lt;a&gt;</code> element</li>\n<li><code>aria-label</code> -- optional override for descriptive screen reader text, set from the <code>label</code> prop</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use on question pages and transactional service pages to help users navigate back to the previous step.</li>\n<li>Use in multi-page forms where users may need to review or change earlier answers.</li>\n<li>Use when the user's journey is linear and going back makes contextual sense.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use on content pages such as health information articles -- there is no transaction to go back in.</li>\n<li>Do not use alongside BreadcrumbNav -- choose one navigation pattern, not both.</li>\n<li>Do not use when the previous page is not meaningful in context -- consider BreadcrumbNav for hierarchical navigation instead.</li>\n<li>Do not use for general \"return to homepage\" actions -- use a standard link or BreadcrumbNav.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a semantic <code>&lt;a&gt;</code> element with optional <code>aria-label</code> override and zero visual styling. The consumer is responsible for all CSS including left-arrow or chevron icons, link color, underline style, hover effects, and focus indicators.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.back-link</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;a&gt;</code> element with class <code>back-link</code></li>\n<li>Verify aria-label<code> -- optional override for descriptive screen reader text, set from the </code>label` prop</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the back link consistently at the top-left of the content area. Include a left-pointing arrow icon to visually reinforce the \"back\" direction.</li>\n<li><strong>Developers</strong>: Use the <code>label</code> prop to provide descriptive screen reader text when the visible text is short (e.g., \"Back\" visible but \"Return to dashboard\" announced).</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a semantic <code>&lt;a&gt;</code> element for backward navigation</li>\n<li>Same HTML pattern as a standard link but semantically represents \"going back\"</li>\n<li>Supports an optional <code>aria-label</code> override for more descriptive screen reader text</li>\n<li>All link text is provided through the children slot</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;a&gt;</code> element</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>go-to-top</code> — a link that returns users to the top of a long page</li>\n<li><code>skip-link</code> — a hidden link for keyboard users to skip to main content</li>\n<li><code>breadcrumb-nav</code> — a navigation container for breadcrumb trail links</li>\n<li><code>action-link</code> — a hyperlink styled as an action trigger</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a\">MDN a element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<a class=\"back-link\" href=\"#\">Back</a>";
  const svelteSource: string = "// In your Svelte component:\nimport BackLink from \"lily-design-system-svelte-headless/components/BackLink/BackLink.svelte\";\n\n<BackLink>BackLink</BackLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import BackLink from \"./BackLink.svelte\";\n<\/script>\n\n<BackLink href=\"/previous-page\">Back to previous page</BackLink>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Back Link — Lily Design System</title>
  <meta name="description" content="A back link is a navigational component that allows users to return to a previous page or step within an application. It renders as a semantic anchor (&lt;a&gt;) element with optional aria-label for enha..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/back-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: back-link</li>
      <li>PascalCase: BackLink</li>
      <li>Description: a navigation link to return to a previous page</li>
      <li>Purpose: Takes people back to the page or step they came from. Use breadcrumbs to show the whole path.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .back-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>link</code> role from the <code>&lt;a&gt;</code> element</li>
      <li><code>aria-label</code> -- optional override for descriptive screen reader text, set from the <code>label</code> prop</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the link</li>
      <li>Enter: Activate the link (browser default)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (required) -- the URL to navigate back to</li>
      <li><code>label</code>: string (optional, default: undefined) -- accessible label override via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the link text/content</li>
      <li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;a&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/back-link/flush-above-the-heading.html">Back link: flush above the page heading</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
