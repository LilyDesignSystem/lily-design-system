<script lang="ts">
  const intro: string = "<h1>Tag</h1>\n\n<p>A tag is a small component used to label, categorize, or indicate the status of an item. Tags are commonly used in content management systems, product listings, article metadata, and filtering interfaces to visually group or classify content. They typically display short text such as category names, keywords, status labels, or attribute values.</p>\n\n<p>Tags help users quickly scan and identify relevant information, and are presented as inline elements alongside other content. This headless component renders as a <code>&lt;span&gt;</code> with <code>role=\"status\"</code> and an accessible label, providing semantic structure for screen reader announcements while consumers apply their own visual styling.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Tag label=\"Status: Completed\"&gt;Completed&lt;/Tag&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Tag label=\"Status: Overdue\"&gt;Overdue&lt;/Tag&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Tag label=\"Status: Active\"&gt;Active&lt;/Tag&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Tag label=\"Status: Inactive\"&gt;Inactive&lt;/Tag&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for screen readers via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the tag's visible content (text, etc.)</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- tags are informational, not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"status\"</code> -- identifies this as a live region for screen reader announcements of content changes</li>\n<li><code>aria-label</code> -- provides an accessible name from the <code>label</code> prop, giving expanded context beyond the visible tag text</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when it is useful for users to know the status of an item, such as \"Completed\", \"Active\", or \"Urgent\"</li>\n<li>Use when items can have more than one status and users need to distinguish between them at a glance</li>\n<li>Use adjective-based labels (e.g. \"Active\", \"Overdue\") to avoid implying the tag is interactive</li>\n<li>Use within task lists, tables, or summary cards to communicate progress or state</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as interactive elements -- tags are read-only status indicators, not buttons or links</li>\n<li>Do not use when a single status is always the same for every item -- there is nothing to distinguish</li>\n<li>Do not use for categorisation or filtering labels -- use Badge instead for labelling and categorising</li>\n<li>Do not use too many statuses -- keep the number minimal so users can remember their meaning</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;span&gt;</code> with <code>role=\"status\"</code> and <code>aria-label</code>, creating an implicit live region for screen reader announcements. The consumer provides all visual styling including background color, border radius, padding, and typography.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tag</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;span&gt;</code> element with class <code>tag</code></li>\n<li>Verify role=\"status\"` -- identifies this as a live region for screen reader announcements of content changes</li>\n<li>Verify aria-label<code> -- provides an accessible name from the </code>label` prop, giving expanded context beyond the visible tag text</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use color-coding consistently to distinguish tag categories, but do not rely on color alone -- include text labels. Keep tags compact with consistent padding and font size.</li>\n<li><strong>Developers</strong>: Use the <code>label</code> prop to provide expanded context for screen readers beyond the visible tag text (e.g., <code>label=\"Priority: High\"</code> with visible text \"High\"). Be aware that <code>role=\"status\"</code> creates a live region, so dynamic content changes will be announced.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;span&gt;</code> element with <code>role=\"status\"</code> and <code>aria-label</code></li>\n<li><code>role=\"status\"</code> creates an implicit live region, so screen readers announce content changes</li>\n<li>All visible content is provided through the <code>children</code> slot</li>\n<li>Uses props for prop destructuring with rest props spread</li>\n<li>No hardcoded strings; all text comes through props for internationalization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Tag is designed to be used as a child of TagGroup. The TagGroup provides a <code>role=\"group\"</code> container with an accessible label, while each Tag provides an individual labeled status element within the group.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tag-group</code> — a group of tag elements</li>\n<li><code>tag-input-div</code> — an input for adding and removing tags</li>\n<li><code>badge</code> — a small label for counts, statuses, or categories</li>\n<li><code>status-tag</code> — a tag showing the current status of a task</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"tag\">Category</span>";
  const svelteSource: string = "// In your Svelte component:\nimport Tag from \"lily-design-system-svelte-headless/components/Tag/Tag.svelte\";\n\n<Tag>\n  <!-- content -->\n</Tag>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Tag from \"./Tag.svelte\";\n<\/script>\n\n<Tag label=\"Category\">Design</Tag>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tag — Lily Design System</title>
  <meta name="description" content="A tag is a small component used to label, categorize, or indicate the status of an item. Tags are commonly used in content management systems, product listings, article metadata, and filtering inte..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tag/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tag</li>
      <li>PascalCase: Tag</li>
      <li>Description: a keyword label for categorizing content</li>
      <li>Purpose: Labels an item with a keyword or a status so it can be told from others at a glance, in words and not colour alone.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .tag</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Default: no role; the <code>label</code> is screen-reader text after the content, for context the visible text lacks (visible "High", label "priority": read as "High priority")</li>
      <li>With <code>live</code>: <code>role="status"</code> (a polite live region) and <code>aria-label</code> from the <code>label</code> prop</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- tags are informational, not interactive</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label for screen readers: screen-reader text by default, <code>aria-label</code> when <code>live</code></li>
      <li><code>live</code>: boolean (default false) -- render a <code>role="status"</code> live region</li>
      <li><code>children</code>: slot (required) -- the tag's visible content (text, etc.)</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/whole-item-link.html">Collection list: each item as one link</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
