<script lang="ts">
  const intro: string = "<h1>Don't List Item</h1>\n\n<p>A single item within a DontList. Renders a semantic <code>&lt;li&gt;</code> element representing one discouraged action or practice to avoid. This component is designed to be placed inside a DontList <code>&lt;ul&gt;</code>, providing proper list item semantics for do/don't guidance patterns.</p>\n\n<p>The consumer provides the content through the children slot. The component is intentionally minimal, serving as a semantic wrapper that can be styled by the consumer.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DontList heading=\"Don't\"&gt;\n  &lt;DontListItem&gt;do not burst a blister yourself&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;do not peel the skin off a burst blister&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;do not pick at the edges of the remaining skin&lt;/DontListItem&gt;\n&lt;/DontList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- list item content describing a discouraged action</li>\n<li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;li&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None directly -- standard list item with no interactive behavior</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Semantic <code>&lt;li&gt;</code> provides implicit <code>listitem</code> role</li>\n<li>Inherits list context from the parent DontList <code>&lt;ul&gt;</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside DontList to represent one discouraged action or practice to avoid.</li>\n<li>Use with text starting with \"do not\" to make the prohibition clear.</li>\n<li>Use when each guidance item needs individual styling or interactive behavior.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of DontList -- it has no standalone meaning and requires a parent <code>&lt;ul&gt;</code> container.</li>\n<li>Do not use for encouraged actions -- use DoListItem inside DoList instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic <code>&lt;li&gt;</code> element that inherits list context from its parent DontList. It handles proper list item semantics. The consumer provides all visual styling, icons, and content for the individual item.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.dont-list-item</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;li&gt;</code> element with class <code>dont-list-item</code></li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep each item to a single, clear sentence. Use consistent visual markers (e.g., cross marks) across all dont-list items.</li>\n<li><strong>Developers</strong>: Always place DontListItem inside a DontList component for valid HTML structure. Use <code>restProps</code> to add custom data attributes or event handlers.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a semantic <code>&lt;li&gt;</code> element for use within a DontList <code>&lt;ul&gt;</code></li>\n<li>All content is provided through the children slot</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;li&gt;</code> element for consumer customization</li>\n<li>Should be placed inside a DontList component for valid HTML</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dont-list</code> — a guideline list of discouraged dont-list-item components</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ul class=\"dont-list\"><li class=\"dont-list-item\">Don't use div for buttons</li></ul>";
  const svelteSource: string = "// In your Svelte component:\nimport DontListItem from \"lily-design-system-svelte-headless/components/DontListItem/DontListItem.svelte\";\n\n<DontListItem>\n  <!-- DontListItem content -->\n</DontListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DontListItem from \"./DontListItem.svelte\";\n  import DontList from \"../DontList/DontList.svelte\";\n<\/script>\n\n<DontList label=\"Avoid\">\n  <DontListItem>Skip alt text</DontListItem>\n  <DontListItem>Use only color for meaning</DontListItem>\n</DontList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Don't List Item — Lily Design System</title>
  <meta name="description" content="A single item within a DontList. Renders a semantic &lt;li&gt; element representing one discouraged action or practice to avoid. This component is designed to be placed inside a DontList &lt;ul&gt;, providing ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/dont-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: dont-list-item</li>
      <li>PascalCase: DontListItem</li>
      <li>Description: a discouraged-practice item in a dont-list guideline list</li>
      <li>Purpose: Holds one practice to avoid.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .dont-list-item</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Semantic <code>&lt;li&gt;</code> provides implicit <code>listitem</code> role</li>
      <li>Inherits list context from the parent DontList <code>&lt;ul&gt;</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None directly -- standard list item with no interactive behavior</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- list item content describing a discouraged action</li>
      <li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;li&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
