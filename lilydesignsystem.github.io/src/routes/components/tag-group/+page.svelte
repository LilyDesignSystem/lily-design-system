<script lang="ts">
  const intro: string = "<h1>Tag Group</h1>\n\n<p>TagGroup is a headless container for a collection of related tags. It uses the ARIA <code>group</code> role with an accessible label to semantically associate tag elements, making the collection understandable to screen readers and other assistive technologies.</p>\n\n<p>This component is useful for displaying categories, skills, technologies, or any set of labels that belong together. Consumers provide the individual tag elements as children and bring their own styling.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TagGroup label=\"Patient statuses\"&gt;\n  &lt;Tag label=\"Status: Verified\"&gt;Verified&lt;/Tag&gt;\n  &lt;Tag label=\"Status: NHS patient\"&gt;NHS patient&lt;/Tag&gt;\n  &lt;Tag label=\"Status: Review due\"&gt;Review due&lt;/Tag&gt;\n&lt;/TagGroup&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the group via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- tag elements to render inside the group</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard behavior depends on the child tag elements provided by the consumer.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"group\"</code> -- identifies the container as a semantic grouping of related elements</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing the purpose of the tag collection</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display multiple tags together, such as statuses or categories applied to a single item</li>\n<li>Use within cards, table rows, or list items where an item has several attributes to show</li>\n<li>Use to visually group related status indicators with consistent spacing</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for a single tag -- render the Tag component directly</li>\n<li>Do not use for interactive chip or filter patterns -- use ToggleGroup or SegmentGroup instead</li>\n<li>Do not use for tag creation and removal -- use TagInputDiv for editable tag lists</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> and <code>aria-label</code> to semantically associate child tag elements. It provides grouping semantics for assistive technologies. The consumer provides all visual styling including layout (flex, grid, wrap), spacing, and gap between tags.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tag-group</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tag-group</code></li>\n<li>Verify role=\"group\"` -- identifies the container as a semantic grouping of related elements</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing the purpose of the tag collection</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a horizontal flex-wrap layout with consistent gaps between tags. Consider a label or heading above the group to visually identify the tag category.</li>\n<li><strong>Developers</strong>: Use a descriptive <code>label</code> prop that names the collection (e.g., \"Technologies\", \"Skills\"). Pair TagGroup with Tag children for proper semantic structure.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> to semantically group child tag elements</li>\n<li>Uses <code>aria-label</code> for an accessible name describing the group</li>\n<li>Accepts a <code>children</code> slot for rendering tag elements inside the group</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization</li>\n<li>pattern: standard props destructuring with typed props</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>TagGroup uses the Group/Item composition pattern. Place Tag components as children inside TagGroup. The TagGroup provides the <code>role=\"group\"</code> container with an accessible label, while each Tag provides an individual labeled element within the group.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tag</code> — a keyword label for categorizing content</li>\n<li><code>tag-input-div</code> — an input for adding and removing tags</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tag-group\"><span class=\"tag\">Design</span><span class=\"tag\">Development</span><span class=\"tag\">Testing</span></div>";
  const svelteSource: string = "// In your Svelte component:\nimport TagGroup from \"lily-design-system-svelte-headless/components/TagGroup/TagGroup.svelte\";\n\n<TagGroup>\n  <!-- list children -->\n</TagGroup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TagGroup from \"./TagGroup.svelte\";\n  import Tag from \"../Tag/Tag.svelte\";\n<\/script>\n\n<TagGroup label=\"Technologies\">\n  <Tag label=\"Technology\">Svelte</Tag>\n  <Tag label=\"Technology\">TypeScript</Tag>\n  <Tag label=\"Technology\">Vite</Tag>\n</TagGroup>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tag Group — Lily Design System</title>
  <meta name="description" content="TagGroup is a headless container for a collection of related tags. It uses the ARIA group role with an accessible label to semantically associate tag elements, making the collection understandable ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tag-group/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tag-group</li>
      <li>PascalCase: TagGroup</li>
      <li>Description: a group of tag elements</li>
      <li>Purpose: Groups related tags so they are announced as a set.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tag-group</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> -- identifies the container as a semantic grouping of related elements</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing the purpose of the tag collection</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the group via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- tag elements to render inside the group</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
