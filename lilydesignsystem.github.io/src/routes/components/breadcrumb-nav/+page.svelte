<script lang="ts">
  const intro: string = "<h1>Breadcrumb Nav</h1>\n\n<p>A breadcrumb nav is a navigational component that displays a trail of links representing the user's current location within a site's hierarchy. Breadcrumbs help users understand where they are in the site structure and allow quick navigation back to any ancestor page. They are especially useful in sites with deep hierarchies such as e-commerce catalogs, documentation sites, and content management systems.</p>\n\n<p>BreadcrumbNav is typically a compound component. It provides the parent container structure (a <code>&lt;nav&gt;</code>), while individual breadcrumb entries are rendered using the BreadcrumbListItem component. The parent provides the navigation landmark semantics, and each BreadcrumbListItem renders as an <code>&lt;li&gt;</code> with optional <code>aria-current=\"page\"</code> for the current page.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the navigation landmark</li>\n<li><code>children</code>: slot (required) -- BreadcrumbListItem components</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus moves between links in the breadcrumb trail</li>\n<li>Enter: Activates the focused breadcrumb link</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;nav&gt;</code> with <code>aria-label</code> creates a navigation landmark for the breadcrumb trail</li>\n<li><code>&lt;ol&gt;</code> conveys the ordered hierarchical relationship of the trail</li>\n<li><code>aria-current=\"page\"</code> on the BreadcrumbListItem for the current page</li>\n<li>Implicit <code>listitem</code> role from semantic <code>&lt;li&gt;</code> elements</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use on content pages with a defined hierarchy to show users where they are in the site structure</li>\n<li>Use to let users navigate back or up a level when they cannot find what they need on the current page</li>\n<li>Use on information-heavy sites where users may arrive via search and need orientation</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use in transactional journeys or multi-step forms -- breadcrumbs interfere with task completion; use BackLink instead</li>\n<li>Do not use alongside BackLink -- choose one navigation pattern</li>\n<li>Do not use on flat sites with no meaningful hierarchy -- use ContentsNav for in-page navigation instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;nav&gt;</code> landmark with <code>aria-label</code> containing an <code>&lt;ol&gt;</code> for ordered hierarchy, with zero visual styling. The consumer is responsible for all CSS including separator characters between items, link styling, current page indicator styling, spacing, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.breadcrumb-nav</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;nav&gt;</code> element with class <code>breadcrumb-nav</code></li>\n<li>Verify &lt;nav&gt;<code>with</code>aria-label` creates a navigation landmark for the breadcrumb trail</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Add visual separators (such as \"/\" or \"&gt;\") between breadcrumb items via CSS pseudo-elements. Ensure the current page item is visually distinct from the linked ancestors.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop (e.g., \"Breadcrumb\") for the navigation landmark. The last item should use the <code>current</code> prop and contain plain text rather than a link.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> element for the navigation landmark</li>\n<li><code>aria-label</code> on the <code>&lt;nav&gt;</code> provides an accessible name (e.g. \"Breadcrumb\")</li>\n<li>Consumer places BreadcrumbList component and BreadcrumbListItem components as children</li>\n<li>Separator characters (e.g. \"/\" or \"&gt;\") between items should be added by the consumer via CSS or text</li>\n<li>The final item typically uses the <code>current</code> prop and contains plain text instead of a link</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;nav&gt;</code> for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>BreadcrumbNav follows the Nav / List / ListItem composition pattern:</p>\n\n<ul>\n<li><strong>BreadcrumbNav</strong> -- outer <code>&lt;nav&gt;</code> container providing the navigation landmark and accessible label.</li>\n<li><strong>BreadcrumbList</strong> -- <code>&lt;ol&gt;</code> list conveying the ordered hierarchical relationship.</li>\n<li><strong>BreadcrumbListItem</strong> -- individual <code>&lt;li&gt;</code> items, each containing a link or the current page text.</li>\n</ul>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>breadcrumb-list</code> — an ordered list of breadcrumb list items</li>\n<li><code>breadcrumb-list-item</code> — one breadcrumb list item in the trail</li>\n<li><code>breadcrumb-link</code> — one breadcrumb link in the trail</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/ umb/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<nav class=\"breadcrumb-nav\" aria-label=\"Breadcrumb\"><ol class=\"breadcrumb-list\"><li class=\"breadcrumb-list-item\"><a class=\"breadcrumb-link\" href=\"#\">Home</a></li><li class=\"breadcrumb-list-item\" data-current aria-current=\"page\">Current Page</li></ol></nav>";
  const svelteSource: string = "// In your Svelte component:\nimport BreadcrumbNav from \"lily-design-system-svelte-headless/components/BreadcrumbNav/BreadcrumbNav.svelte\";\n\n<BreadcrumbNav label=\"Navigation\">\n  <!-- nav children -->\n</BreadcrumbNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import BreadcrumbNav from \"./BreadcrumbNav.svelte\";\n  import BreadcrumbList from \"../BreadcrumbList/BreadcrumbList.svelte\";\n  import BreadcrumbListItem from \"../BreadcrumbListItem/BreadcrumbListItem.svelte\";\n<\/script>\n\n<BreadcrumbNav label=\"Breadcrumb\">\n  <BreadcrumbList>\n    <BreadcrumbListItem><a href=\"/\">Home</a></BreadcrumbListItem>\n    <BreadcrumbListItem><a href=\"/shop\">Shop</a></BreadcrumbListItem>\n    <BreadcrumbListItem current>Widget</BreadcrumbListItem>\n  </BreadcrumbList>\n</BreadcrumbNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Breadcrumb Nav — Lily Design System</title>
  <meta name="description" content="A breadcrumb nav is a navigational component that displays a trail of links representing the user's current location within a site's hierarchy. Breadcrumbs help users understand where they are in t..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/breadcrumb-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: breadcrumb-nav</li>
      <li>PascalCase: BreadcrumbNav</li>
      <li>Description: a navigation container for breadcrumb trail links</li>
      <li>Purpose: Shows where the current page sits in the site's hierarchy and lets the user go back up one level at a time.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .breadcrumb-nav</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;nav&gt;</code> with <code>aria-label</code> creates a navigation landmark for the breadcrumb trail</li>
      <li><code>&lt;ol&gt;</code> conveys the ordered hierarchical relationship of the trail</li>
      <li><code>aria-current="page"</code> on the BreadcrumbListItem for the current page</li>
      <li>Implicit <code>listitem</code> role from semantic <code>&lt;li&gt;</code> elements</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus moves between links in the breadcrumb trail</li>
      <li>Enter: Activates the focused breadcrumb link</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the navigation landmark</li>
      <li><code>children</code>: slot (required) -- BreadcrumbListItem components</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/breadcrumb-nav/flush-above-the-heading.html">Breadcrumb: flush above the page heading</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
