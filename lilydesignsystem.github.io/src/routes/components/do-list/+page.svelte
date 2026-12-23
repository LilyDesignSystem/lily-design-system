<script lang="ts">
  const intro: string = "<h1>Do List</h1>\n\n<p>A do list presents recommended actions or best practices as a list of items. It is used in design system documentation, guidelines, and instructional content to clearly communicate what users or developers should do. The list is paired with the DontList component to create do/don't guidance patterns.</p>\n\n<p>This component renders a semantically labeled unordered list with <code>role=\"list\"</code> to ensure assistive technology announces it as a list even when CSS may remove default list semantics. The default label is \"Do\", making it immediately usable without configuration.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DoList heading=\"Do\"&gt;\n  &lt;DoListItem&gt;cover blisters that are likely to burst with a soft plaster or dressing&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;wash your hands before touching a burst blister&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;allow the fluid in a burst blister to drain before covering it with a plaster or dressing&lt;/DoListItem&gt;\n&lt;/DoList&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DoList heading=\"Do\"&gt;\n  &lt;DoListItem&gt;take paracetamol or ibuprofen to ease pain or discomfort&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;drink plenty of fluids to avoid dehydration&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;rest and let your body recover&lt;/DoListItem&gt;\n&lt;/DoList&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DoList label=\"Recommended\"&gt;\n  &lt;DoListItem&gt;Provide alt text for images&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;Use sufficient color contrast&lt;/DoListItem&gt;\n  &lt;DoListItem&gt;Test with keyboard navigation&lt;/DoListItem&gt;\n&lt;/DoList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (default: <code>\"Do\"</code>) -- accessible name for the list</li>\n<li><code>children</code>: slot (required) -- list items, each should be an <code>&lt;li&gt;</code> element</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;ul&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container for list items.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"list\"</code> -- explicitly declares list semantics on the <code>&lt;ul&gt;</code>, ensuring assistive technology announces it as a list</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the list (defaults to \"Do\")</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to give users a clear list of encouraged actions, such as self-care advice or best practices.</li>\n<li>Use alongside DontList to present contrasting do and don't guidance on the same topic.</li>\n<li>Use when there are 2 or more recommended actions to list -- the list format reinforces the pattern.</li>\n<li>Use with lowercase text that describes each action directly, without prefixing items with \"do\".</li>\n<li>Use before any corresponding DontList -- dos come before don'ts.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use with only 1 item -- use InsetText for a single piece of guidance or WarningCallout for important advice.</li>\n<li>Do not use for step-by-step instructions -- use a numbered list or TaskList instead.</li>\n<li>Do not use inside other interactive patterns like CareCard -- keep do lists in their own section.</li>\n<li>Do not use for general-purpose lists -- use a standard <code>&lt;ul&gt;</code> or CheckList instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;ul&gt;</code> with explicit <code>role=\"list\"</code> to preserve list semantics even when CSS removes default markers, and <code>aria-label</code> for accessible naming. The consumer provides all visual styling, icons, and layout for the list and its items.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.do-list</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> element with class <code>do-list</code></li>\n<li>Verify role=\"list\"<code> -- explicitly declares list semantics on the </code>&lt;ul&gt;`, ensuring assistive technology announces it as a list</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the list (defaults to \"Do\")</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a distinct visual treatment (such as a green check mark or positive color) to differentiate do-list items from dont-list items. Keep items concise and actionable.</li>\n<li><strong>Developers</strong>: Place DoListItem components as children. Override the <code>label</code> prop for internationalization when the default \"Do\" label is not appropriate.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;ul&gt;</code> element with explicit <code>role=\"list\"</code> to preserve list semantics</li>\n<li>Uses <code>aria-label</code> to provide an accessible name (defaults to \"Do\")</li>\n<li>Children slot is rendered inside the list; each child should be an <code>&lt;li&gt;</code> element</li>\n<li>Label prop has a sensible default but can be overridden for internationalization</li>\n<li>Spreads <code>restProps</code> on the <code>&lt;ul&gt;</code> element</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>DoList composes with DoListItem using the List/ListItem pattern. DoList renders the <code>&lt;ul&gt;</code> container, and each DoListItem renders an <code>&lt;li&gt;</code> within it. Pair with DontList and DontListItem for complete do/don't guidance.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>do-list-item</code> — an encouraged-practice item in a do-list guideline list</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul</li>\n<li>WAI list role: https://www.w3.org/WAI/ARIA/apd/roles/list/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ul class=\"do-list\"><li class=\"do-list-item\">Do use semantic HTML</li><li class=\"do-list-item\">Do add ARIA labels</li></ul>";
  const svelteSource: string = "// In your Svelte component:\nimport DoList from \"lily-design-system-svelte-headless/components/DoList/DoList.svelte\";\n\n<DoList>\n  <!-- list children -->\n</DoList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DoList from \"./DoList.svelte\";\n  import DoListItem from \"../DoListItem/DoListItem.svelte\";\n<\/script>\n\n<DoList label=\"Recommended\">\n  <DoListItem>Write clear labels</DoListItem>\n  <DoListItem>Use semantic HTML</DoListItem>\n</DoList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Do List — Lily Design System</title>
  <meta name="description" content="A do list presents recommended actions or best practices as a list of items. It is used in design system documentation, guidelines, and instructional content to clearly communicate what users or de..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/do-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: do-list</li>
      <li>PascalCase: DoList</li>
      <li>Description: a guideline list of encouraged do-list-item components</li>
      <li>Purpose: Lists recommended practices, usually beside a list of what not to do.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;ul&gt;</li>
      <li>CSS class: .do-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="list"</code> -- explicitly declares list semantics on the <code>&lt;ul&gt;</code>, ensuring assistive technology announces it as a list</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the list</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the list</li>
      <li><code>children</code>: slot (required) -- list items, each should be an <code>&lt;li&gt;</code> element</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;ul&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
