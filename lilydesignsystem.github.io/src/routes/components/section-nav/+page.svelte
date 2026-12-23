<script lang="ts">
  const intro: string = "<h1>SectionNav</h1>\n\n<p>A navigation container for section navigation links.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SectionNav label=\"In this section\"&gt;\n  &lt;SectionList&gt;\n    &lt;SectionListItem&gt;&lt;SectionLink href=\"/section-a\"&gt;Section A&lt;/SectionLink&gt;&lt;/SectionListItem&gt;\n    &lt;SectionListItem&gt;&lt;SectionLink href=\"/section-b\" current&gt;Section B&lt;/SectionLink&gt;&lt;/SectionListItem&gt;\n  &lt;/SectionList&gt;\n&lt;/SectionNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>label</code></td><td>string (required)</td><td>—</td><td>Accessible label for the navigation landmark</td></tr>\n<tr><td><code>children</code></td><td>slot (required)</td><td>—</td><td>The <code>SectionList</code> and its children</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;nav&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab moves focus through the contained links</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;nav&gt;</code> element is a navigation landmark</li>\n<li><code>aria-label</code> (from <code>label</code>) names the landmark</li>\n<li><code>aria-current=\"page\"</code> should be applied by the consumer to the current <code>SectionLink</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Showing a sibling-page menu for a content section (typically rendered as a left-side or top sub-navigation)</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>BreadcrumbNav</code> for hierarchical position navigation</li>\n<li>Use <code>ContentsNav</code> for in-page anchor links</li>\n<li>Use <code>NavigationMenu</code> for global site navigation</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.section-nav</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>section-list</code> — list element used inside <code>SectionNav</code></li>\n<li><code>section-list-item</code> — list item</li>\n<li><code>section-link</code> — individual link</li>\n<li><code>contents-nav</code> — in-page anchor navigation</li>\n<li><code>breadcrumb-nav</code> — hierarchical breadcrumb</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav\">MDN nav element</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> landmark with <code>aria-label</code> to identify it (e.g. \"In this section\")</li>\n<li>Wraps a <code>SectionList</code> of <code>SectionListItem</code> containing <code>SectionLink</code> children</li>\n<li>Companion components: <code>SectionList</code>, <code>SectionListItem</code>, <code>SectionLink</code></li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;nav&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"section-nav\" aria-label=\"a navigation container for section navigation links\">SectionNav</div>";
  const svelteSource: string = "// In your Svelte component:\nimport SectionNav from \"lily-design-system-svelte-headless/components/SectionNav/SectionNav.svelte\";\n\n<SectionNav label=\"Navigation\">\n  <!-- nav children -->\n</SectionNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SectionNav from \"./SectionNav.svelte\";\n  import SectionList from \"../SectionList/SectionList.svelte\";\n  import SectionListItem from \"../SectionListItem/SectionListItem.svelte\";\n  import SectionLink from \"../SectionLink/SectionLink.svelte\";\n<\/script>\n\n<SectionNav label=\"Your account\">\n  <SectionList>\n    <SectionListItem><SectionLink href=\"/account/loans\">Loans</SectionLink></SectionListItem>\n    <SectionListItem><SectionLink href=\"/account/holds\">Holds</SectionLink></SectionListItem>\n  </SectionList>\n</SectionNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>SectionNav — Lily Design System</title>
  <meta name="description" content="A navigation container for section navigation links." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/section-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: section-nav</li>
      <li>PascalCase: SectionNav</li>
      <li>Description: a navigation container for section navigation links</li>
      <li>Purpose: Marks a set of section links as a navigation landmark.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .section-nav</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;nav&gt;</code> element is a navigation landmark</li>
      <li><code>aria-label</code> (from <code>label</code>) names the landmark</li>
      <li><code>aria-current="page"</code> should be applied by the consumer to the current <code>SectionLink</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab moves focus through the contained links</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) (default: —) — Accessible label for the navigation landmark</li>
      <li><code>children</code>: slot (required) (default: —) — The <code>SectionList</code> and its children</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;nav&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
