<script lang="ts">
  const intro: string = "<h1>Don't List</h1>\n\n<p>A don't list presents discouraged actions or practices to avoid as a list of items. It is used in design system documentation, guidelines, and instructional content to clearly communicate what users or developers should not do. The list is paired with the DoList component to create do/don't guidance patterns.</p>\n\n<p>This component renders a semantically labeled unordered list with <code>role=\"list\"</code> to ensure assistive technology announces it as a list even when CSS may remove default list semantics. The default label is \"Don't\", making it immediately usable without configuration.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DontList heading=\"Don't\"&gt;\n  &lt;DontListItem&gt;do not burst a blister yourself&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;do not peel the skin off a burst blister&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;do not pick at the edges of the remaining skin&lt;/DontListItem&gt;\n&lt;/DontList&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DontList heading=\"Don't\"&gt;\n  &lt;DontListItem&gt;do not take aspirin for children under 16&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;do not give more than the recommended dose&lt;/DontListItem&gt;\n&lt;/DontList&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DontList label=\"Avoid\"&gt;\n  &lt;DontListItem&gt;Hard-code user-facing strings&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;Rely on placeholder text as labels&lt;/DontListItem&gt;\n  &lt;DontListItem&gt;Remove focus indicators&lt;/DontListItem&gt;\n&lt;/DontList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (default: <code>\"Don't\"</code>) -- accessible name for the list</li>\n<li><code>children</code>: slot (required) -- list items, each should be an <code>&lt;li&gt;</code> element</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;ul&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container for list items.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"list\"</code> -- explicitly declares list semantics on the <code>&lt;ul&gt;</code>, ensuring assistive technology announces it as a list</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the list (defaults to \"Don't\")</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to give users a clear list of discouraged actions or things to avoid.</li>\n<li>Use alongside DoList to present contrasting do and don't guidance on the same topic.</li>\n<li>Use when there are 2 or more actions to discourage -- the list format reinforces the warning.</li>\n<li>Use with text starting with \"do not\" to make each prohibition clear.</li>\n<li>Use after any corresponding DoList -- dos come before don'ts.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use with only 1 item -- use WarningCallout for a single important warning or InsetText for general guidance.</li>\n<li>Do not use for critical safety warnings that could impact health -- use WarningCallout or CareCard instead.</li>\n<li>Do not use inside other interactive patterns like CareCard -- keep don't lists in their own section.</li>\n<li>Do not use for general-purpose lists -- use a standard <code>&lt;ul&gt;</code> or CheckList instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;ul&gt;</code> with explicit <code>role=\"list\"</code> to preserve list semantics even when CSS removes default markers, and <code>aria-label</code> for accessible naming. The consumer provides all visual styling, icons, and layout for the list and its items.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.dont-list</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> element with class <code>dont-list</code></li>\n<li>Verify role=\"list\"<code> -- explicitly declares list semantics on the </code>&lt;ul&gt;`, ensuring assistive technology announces it as a list</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the list (defaults to \"Don't\")</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a distinct visual treatment (such as a red cross or warning color) to differentiate dont-list items from do-list items. Keep items concise and specific.</li>\n<li><strong>Developers</strong>: Place DontListItem components as children. Override the <code>label</code> prop for internationalization when the default \"Don't\" label is not appropriate.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;ul&gt;</code> element with explicit <code>role=\"list\"</code> to preserve list semantics</li>\n<li>Uses <code>aria-label</code> to provide an accessible name (defaults to \"Don't\")</li>\n<li>Children slot is rendered inside the list; each child should be an <code>&lt;li&gt;</code> element</li>\n<li>Label prop has a sensible default but can be overridden for internationalization</li>\n<li>Spreads <code>restProps</code> on the <code>&lt;ul&gt;</code> element</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>DontList composes with DontListItem using the List/ListItem pattern. DontList renders the <code>&lt;ul&gt;</code> container, and each DontListItem renders an <code>&lt;li&gt;</code> within it. Pair with DoList and DoListItem for complete do/don't guidance.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dont-list-item</code> — a discouraged-practice item in a dont-list guideline list</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul</li>\n<li>WAI list role: https://www.w3.org/WAI/ARIA/apd/roles/list/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ul class=\"dont-list\"><li class=\"dont-list-item\">Don't use div for buttons</li><li class=\"dont-list-item\">Don't skip heading levels</li></ul>";
  const svelteSource: string = "// In your Svelte component:\nimport DontList from \"lily-design-system-svelte-headless/components/DontList/DontList.svelte\";\n\n<DontList>\n  <!-- list children -->\n</DontList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DontList from \"./DontList.svelte\";\n  import DontListItem from \"../DontListItem/DontListItem.svelte\";\n<\/script>\n\n<DontList label=\"Avoid\">\n  <DontListItem>Skip alt text</DontListItem>\n  <DontListItem>Use only color for meaning</DontListItem>\n</DontList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Don't List — Lily Design System</title>
  <meta name="description" content="A don't list presents discouraged actions or practices to avoid as a list of items. It is used in design system documentation, guidelines, and instructional content to clearly communicate what user..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/dont-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: dont-list</li>
      <li>PascalCase: DontList</li>
      <li>Description: a guideline list of discouraged dont-list-item components</li>
      <li>Purpose: Lists practices to avoid, usually beside a list of what to do.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;ul&gt;</li>
      <li>CSS class: .dont-list</li>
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
