<script lang="ts">
  const intro: string = "<h1>Contents Nav</h1>\n\n<p>A contents list provides a table-of-contents navigation with ordered links to page sections. It helps users quickly scan and jump to different parts of a long page, improving navigation and content discoverability.</p>\n\n<p>This component is commonly used at the top of documentation pages, articles, or forms with multiple sections. It renders a semantic <code>&lt;nav&gt;</code> landmark with an ordered list, making the hierarchical structure clear to both visual users and assistive technology. Use ContentsListItem components or <code>&lt;li&gt;</code> elements as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ContentsNav label=\"Pages in this guide\"&gt;\n  &lt;ContentsList&gt;\n    &lt;ContentsListItem aria-current=\"page\"&gt;\n      What is type 2 diabetes?\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/symptoms\"&gt;Symptoms&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/getting-diagnosed\"&gt;Getting diagnosed&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n    &lt;ContentsListItem&gt;\n      &lt;ContentsLink href=\"/conditions/type-2-diabetes/treatment\"&gt;Treatment&lt;/ContentsLink&gt;\n    &lt;/ContentsListItem&gt;\n  &lt;/ContentsList&gt;\n&lt;/ContentsNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the navigation landmark (e.g., \"Contents\", \"On this page\")</li>\n<li><code>children</code>: slot (required) -- list items, typically ContentsListItem components or <code>&lt;li&gt;</code> elements with links</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;nav&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive navigation container. Keyboard navigation is handled natively by the anchor links within list items.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the <code>&lt;nav&gt;</code> landmark, distinguishing it from other navigation regions on the page</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use at the top of a page to help users navigate a small group of related pages, such as pages about a health condition.</li>\n<li>Use for collections of up to 8 related pages -- the mini-hub pattern pairs this with PaginationNav at the bottom.</li>\n<li>Use with <code>aria-label</code> to describe the navigation purpose, such as \"Pages in this guide\".</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for unrelated pages that are not part of a cohesive group -- it will confuse users.</li>\n<li>Do not use for hierarchical site navigation -- use BreadcrumbNav instead.</li>\n<li>Do not use for in-page section links on a single long page -- use anchor links with a table of contents pattern.</li>\n<li>Do not use within multi-page forms -- use Button with BackLink for form step navigation.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless ContentsNav component provides a semantic <code>&lt;nav&gt;</code> element with <code>aria-label</code> for landmark identification, containing an <code>&lt;ol&gt;</code> for ordered section links. The consumer provides all visual styling including positioning (sticky sidebar or inline), borders, spacing, and link appearance.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.contents-nav</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;nav&gt;</code> element with class <code>contents-nav</code></li>\n<li>Verify aria-label={label}<code> -- provides an accessible name for the </code>&lt;nav&gt;` landmark, distinguishing it from other navigation regions on the page</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the contents navigation in a consistent location, such as the top of the content area or a sticky sidebar. Ensure it is visually distinct from the main navigation.</li>\n<li><strong>Developers</strong>: Set the <code>label</code> prop to a descriptive name (e.g., \"On this page\") to differentiate this landmark from other <code>&lt;nav&gt;</code> elements. Use ContentsList and ContentsListItem as children.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> element with <code>aria-label</code> for accessible landmark identification</li>\n<li>Contains an <code>&lt;ol&gt;</code> (ordered list) to convey the sequential nature of page sections</li>\n<li>Children slot is rendered inside the ordered list</li>\n<li>Label prop is required for accessibility, distinguishing this navigation from others on the page</li>\n<li>Spreads <code>restProps</code> on the outer <code>&lt;nav&gt;</code> element</li>\n<li>This is a compound component; use with ContentsListItem for individual entries</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ContentsNav follows the Nav/List/ListItem composition pattern. Use ContentsNav as the outer <code>&lt;nav&gt;</code> landmark, ContentsList as the inner ordered list, and ContentsListItem for each section link entry. This three-level structure ensures proper semantics and landmark navigation for assistive technology users.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>contents-list</code> — an contents ordered list of contents list item components</li>\n<li><code>contents-list-item</code> — one contents list item</li>\n<li><code>contents-link</code> — one table of contents link</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/</li>\n<li>MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<nav class=\"contents-nav\" aria-label=\"Contents\"><ol class=\"contents-list\"><li class=\"contents-list-item\"><a class=\"contents-link\" href=\"#section-1\">Section 1</a></li><li class=\"contents-list-item\"><a class=\"contents-link\" href=\"#section-2\">Section 2</a></li></ol></nav>";
  const svelteSource: string = "// In your Svelte component:\nimport ContentsNav from \"lily-design-system-svelte-headless/components/ContentsNav/ContentsNav.svelte\";\n\n<ContentsNav label=\"Navigation\">\n  <!-- nav children -->\n</ContentsNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ContentsNav from \"./ContentsNav.svelte\";\n  import ContentsList from \"../ContentsList/ContentsList.svelte\";\n  import ContentsListItem from \"../ContentsListItem/ContentsListItem.svelte\";\n<\/script>\n\n<ContentsNav label=\"On this page\">\n  <ContentsList>\n    <ContentsListItem><a href=\"#introduction\">Introduction</a></ContentsListItem>\n    <ContentsListItem><a href=\"#usage\">Usage</a></ContentsListItem>\n    <ContentsListItem><a href=\"#examples\">Examples</a></ContentsListItem>\n  </ContentsList>\n</ContentsNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Contents Nav — Lily Design System</title>
  <meta name="description" content="A contents list provides a table-of-contents navigation with ordered links to page sections. It helps users quickly scan and jump to different parts of a long page, improving navigation and content..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/contents-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: contents-nav</li>
      <li>PascalCase: ContentsNav</li>
      <li>Description: a contents navigation area</li>
      <li>Purpose: Lists the sections of a long page with links to them, so the reader can see its shape and jump to a part.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .contents-nav</li>
      <li>Interactive: no, unless <code>spy</code> is set (then it observes scrolling and marks the current link; it still has no keyboard behaviour of its own)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the <code>&lt;nav&gt;</code> landmark, distinguishing it from other navigation regions on the page</li>
      <li>With <code>spy</code>: <code>aria-current="&#123;current&#125;"</code> on the one active link (default <code>"true"</code>; there is no live region, so scrolling announces nothing)</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the navigation landmark (e.g., "Contents", "On this page")</li>
      <li>A link or URL fragment with a malformed escape (<code>#100%</code>) is used as written instead of throwing (the Roadmaps audit, 2026-12-16)</li>
      <li><code>children</code>: slot (required) -- list items, typically ContentsListItem components or <code>&lt;li&gt;</code> elements with links</li>
      <li><code>spy</code>: boolean, default false -- turn scrollspy on</li>
      <li><code>offset</code>: number (px), default 0 -- the activation line below the top of <code>root</code>; set it to a fixed header's height, matching the targets' <code>scroll-margin-top</code></li>
      <li><code>root</code>: element or null, default null (the viewport) -- a scrolling element other than the viewport</li>
      <li><code>current</code>: string, default <code>"true"</code> -- the <code>aria-current</code> token set on the active link</li>
      <li><code>active</code>: string, bindable -- the id of the section in view (spy only)</li>
      <li><code>onActiveChange</code>: <code>(id) =&gt; void</code> -- called once per change</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;nav&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
