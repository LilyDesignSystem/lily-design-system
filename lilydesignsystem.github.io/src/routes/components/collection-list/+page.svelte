<script lang="ts">
  const intro: string = "<h1>Collection List</h1>\n\n<p>A collection list is a compact <code>&lt;ul&gt;</code> of related items — typically articles, events, search results, or news entries — rendered as a vertical stack of <code>collection-list-item</code> children.</p>\n\n<p>Use it whenever a page presents many small content cards that share a template (heading, optional meta, optional thumbnail) and should be announced as a single list to assistive technology.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic collection of articles:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CollectionList label=\"Recent articles\"&gt;\n  &lt;CollectionListItem heading=\"First post\" meta=\"Jan 5\" /&gt;\n  &lt;CollectionListItem heading=\"Second post\" meta=\"Jan 12\" /&gt;\n&lt;/CollectionList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Composition</h2>\n\n<p>This component is part of the <code>*List</code> <code>*ListItem</code> composition pattern. Pair it with <code>CollectionListItem</code> children to form a complete collection.</p>\n\n<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (optional) -- aria-label for the list</li>\n<li><code>children</code>: slot -- <code>collection-list-item</code> children</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: focus moves to interactive descendants (links, buttons) within items</li>\n<li>The list itself is not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>list</code> role from <code>&lt;ul&gt;</code> element</li>\n<li><code>aria-label</code> is provided when the <code>label</code> prop is set</li>\n<li>Each child contributes a list item via its <code>&lt;li&gt;</code> element</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to present a homogeneous series of related content cards.</li>\n<li>Use when items share the same template and should be announced as a single list.</li>\n<li>Use as the body of search results, news feeds, event calendars.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for navigation menus — use a <code>Nav</code> + <code>List</code> + <code>ListItem</code> composition.</li>\n<li>Do not use for tabular data — use <code>DataTable</code>.</li>\n<li>Do not use for a single item — use the underlying card or article element directly.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders only the <code>&lt;ul&gt;</code> semantics. The list spacing, item dividers, and any visual rhythm are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>collection-list</code> class. Typical treatments remove default list bullets, apply consistent vertical spacing, and add optional dividers between items.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ul&gt;</code> element with class <code>collection-list</code></li>\n<li>Verify <code>aria-label</code> is present when <code>label</code> is supplied</li>\n<li>Verify <code>aria-label</code> is absent when <code>label</code> is omitted</li>\n<li>Verify children render inside the list</li>\n<li>Verify additional HTML attributes pass through to the root <code>&lt;ul&gt;</code></li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep item templates consistent so the list reads predictably. Use a generous vertical rhythm to separate items.</li>\n<li><strong>Developers</strong>: Always supply <code>CollectionListItem</code> children. Add <code>label</code> when the list's purpose is not clear from surrounding context.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;ul&gt;</code> element with class <code>collection-list</code></li>\n<li><code>label</code> prop is <strong>optional</strong> — when supplied it sets <code>aria-label</code> on the list</li>\n<li>Children are expected to be <code>collection-list-item</code> elements</li>\n<li>The <code>&lt;ul&gt;</code> semantics provide list count and item position to screen readers</li>\n<li>Pass-through attributes are forwarded to the root <code>&lt;ul&gt;</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>collection-list-item</code> — one item in a collection list with optional image, heading, meta, and description</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>US Web Design System Collection: https://designsystem.digital.gov/components/collection/</li>\n<li>HTML <code>&lt;ul&gt;</code>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul</li>\n<li>WCAG 1.3.1 Info and Relationships: https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"collection-list\" aria-label=\"a compact list of multiple related items such as articles or events\">CollectionList</div>";
  const svelteSource: string = "// In your Svelte component:\nimport CollectionList from \"lily-design-system-svelte-headless/components/CollectionList/CollectionList.svelte\";\n\n<CollectionList>\n  <!-- list children -->\n</CollectionList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CollectionList from \"./CollectionList.svelte\";\n  import CollectionListItem from \"../CollectionListItem/CollectionListItem.svelte\";\n<\/script>\n\n<CollectionList label=\"Latest articles\">\n  <CollectionListItem\n    heading=\"Article one\"\n    href=\"/a/1\"\n  />\n  <CollectionListItem\n    heading=\"Article two\"\n    href=\"/a/2\"\n  />\n</CollectionList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Collection List — Lily Design System</title>
  <meta name="description" content="A collection list is a compact &lt;ul&gt; of related items — typically articles, events, search results, or news entries — rendered as a vertical stack of collection-list-item children." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/collection-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: collection-list</li>
      <li>PascalCase: CollectionList</li>
      <li>Description: a compact list of multiple related items such as articles or events</li>
      <li>Purpose: Lists related items such as articles, events or search results, each with a heading and optional summary.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;ul&gt;</li>
      <li>CSS class: .collection-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>list</code> role from the <code>&lt;ul&gt;</code> element</li>
      <li><code>aria-label</code> is rendered only when <code>label</code> is provided</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: moves focus to interactive descendants of the items</li>
      <li>The list itself is not interactive</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- aria-label for the list</li>
      <li><code>children</code>: slot -- <code>collection-list-item</code> children</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/independent-actions.html">Collection list: a single-link card beside an item with its own actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/whole-item-link.html">Collection list: each item as one link</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/expander/expandable-rows.html">Expander: rows that open, with their own actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/qr-code-image/pairing-code.html">QR code image: pair a device with a code</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
