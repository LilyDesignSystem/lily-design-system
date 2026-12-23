<script lang="ts">
  const intro: string = "<h1>ContentsLink</h1>\n\n<p>A contents link is a single navigation link within a contents list, typically linking to a page or page section. Contents links are used in tables of contents, page outlines, and section navigation.</p>\n\n<p>This headless component uses an <code>&lt;a&gt;</code> element for native link semantics and keyboard navigation, with <code>aria-current</code> support for indicating the currently active section.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ContentsNav label=\"Pages in this guide\"&gt;\n  &lt;ContentsList&gt;\n    &lt;ContentsListItem aria-current=\"page\"&gt;\n      What is type 2 diabetes?\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/symptoms\"&gt;Symptoms&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/getting-diagnosed\"&gt;Getting diagnosed&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/treatment\"&gt;Treatment&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n  &lt;/ContentsList&gt;\n&lt;/ContentsNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>href</code>: string (required) -- the URL or anchor the link points to</li>\n<li><code>current</code>: boolean (default: false) -- whether this is the currently active section</li>\n<li><code>children</code>: slot (required) -- link text content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the link</li>\n<li>Enter: Follow the link</li>\n<li>(All handled natively by <code>&lt;a&gt;</code> element)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>link</code> role from <code>&lt;a&gt;</code> element</li>\n<li><code>aria-current=\"true\"</code> when the link corresponds to the currently visible section</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside ContentsListItem to create a clickable link to a related page in the guide.</li>\n<li>Use concise, descriptive link text limited to approximately two lines.</li>\n<li>Use it for same-page links, such as local anchors (<code>href=\"#symptoms\"</code>): a page outline that jumps to the sections of the page being read is a fine use.</li>\n<li>Use it as a same-page \"scrollspy\": inside a <code>ContentsNav</code> with <code>spy</code>, the link for the section in view is marked <code>aria-current=\"true\"</code> as the reader scrolls.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for the current page when the list links <em>between pages</em> -- there the current page should be plain text, not a link. (A same-page outline is different: every entry, including the section in view, stays a link and the section in view carries <code>aria-current=\"true\"</code>.)</li>\n<li>Do not use outside of ContentsListItem -- use ActionLink or a standard anchor for standalone links.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a native <code>&lt;a&gt;</code> element with <code>aria-current</code> support for active section indication, with zero visual styling. The consumer is responsible for all CSS including text color, hover state, active/current indicator, and focus styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.contents-link</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;a&gt;</code> element with class <code>contents-link</code></li>\n<li>Verify <code>href</code> attribute is applied</li>\n<li>Verify <code>aria-current</code> is set when <code>current</code> is true</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Visually distinguish the current section link from others. Use indentation to show section hierarchy. Ensure sufficient contrast for link text.</li>\n<li><strong>Developers</strong>: For a same-page outline, give each section an <code>id</code> and point the links at <code>#id</code>; native anchors work without JavaScript and the scrollspy only adds the current marker. Update <code>aria-current</code> dynamically as the user scrolls through sections for accurate screen reader announcements.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses native <code>&lt;a&gt;</code> element for inherent link behavior and keyboard support</li>\n<li><code>aria-current=\"true\"</code> indicates the currently active or visible section</li>\n<li><code>href</code> attribute links to the target page or section anchor</li>\n<li>Content is provided through child elements</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ContentsLink is used within ContentsListItem, which is part of ContentsList and ContentsNav.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>contents-nav</code> — a contents navigation area</li>\n<li><code>contents-list</code> — an contents ordered list of contents list item components</li>\n<li><code>contents-list-item</code> — one contents list item</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a\">MDN a element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<a class=\"contents-link\" href=\"#section\">Contents link</a>";
  const svelteSource: string = "// In your Svelte component:\nimport ContentsLink from \"lily-design-system-svelte-headless/components/ContentsLink/ContentsLink.svelte\";\n\n<ContentsLink>ContentsLink</ContentsLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ContentsLink from \"./ContentsLink.svelte\";\n  import ContentsList from \"../ContentsList/ContentsList.svelte\";\n  import ContentsListItem from \"../ContentsListItem/ContentsListItem.svelte\";\n  let remaining = $state(1);\n<\/script>\n\n<ContentsList>\n  <ContentsListItem>\n    <ContentsLink\n      href=\"/application/details\"\n      count={remaining}\n      countLabel={remaining ? \"1 to do\" : \"Complete\"}>Personal details</ContentsLink\n    >\n  </ContentsListItem>\n</ContentsList>\n<label\n  ><input\n    type=\"checkbox\"\n    checked={remaining === 0}\n    onchange={(event) => (remaining = event.currentTarget.checked ? 0 : 1)}\n  /> Details confirmed</label\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>ContentsLink — Lily Design System</title>
  <meta name="description" content="A contents link is a single navigation link within a contents list, typically linking to a page or page section. Contents links are used in tables of contents, page outlines, and section navigation." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/contents-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: contents-link</li>
      <li>PascalCase: ContentsLink</li>
      <li>Description: one table of contents link</li>
      <li>Purpose: Jumps to one section of the page from a table of contents.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .contents-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>link</code> role from <code>&lt;a&gt;</code> element</li>
      <li><code>aria-current="true"</code> when the link corresponds to the currently visible section</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the link</li>
      <li>Enter: Follow the link</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (required) -- the URL or anchor the link points to</li>
      <li><code>aria-current</code>: string (rest prop) -- <code>"true"</code> for the section in view (a <code>ContentsNav</code> with <code>spy</code> sets it), or <code>"page"</code> for the current page</li>
      <li><code>count</code>: number -- tasks (or items) to show a count for; sets <code>data-count</code>, and <code>data-complete</code> when 0</li>
      <li><code>countLabel</code>: string -- visible, localised count text, rendered inside the link after the text</li>
      <li><code>children</code>: slot (required) -- link text content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
