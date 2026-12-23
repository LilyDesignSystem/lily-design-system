<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>RailNav</h1>\n<p>RailNav is a named navigation rail that folds to icons and expands again.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;RailNav\n  label=&quot;Main&quot;\n  expandLabel=&quot;Expand navigation&quot;\n  collapseLabel=&quot;Collapse navigation&quot;\n  bind:expanded\n&gt;\n  &lt;ul&gt;\n    {#each destinations as destination}\n      &lt;li&gt;&lt;RailLink {...destination} /&gt;&lt;/li&gt;\n    {/each}\n  &lt;/ul&gt;\n&lt;/RailNav&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- accessible name of the navigation</li>\n<li><code>expanded</code>: boolean (default: true) -- bindable. React and Solid: <code>expanded</code> with <code>onExpandedChange</code>, or <code>defaultExpanded</code>. Web Components: the <code>compact</code> attribute and a <code>lily-change</code> event. Blazor: <code>Expanded</code> with <code>ExpandedChanged</code>. Nunjucks and Alpine: see their docs</li>\n<li><code>collapsible</code>: boolean (default: true) -- false renders no fold button, for a rail inside a <code>drawer</code></li>\n<li><code>expandLabel</code>: string (required while collapsible) -- the fold button&#39;s text while compact</li>\n<li><code>collapseLabel</code>: string (required while collapsible) -- the fold button&#39;s text while expanded</li>\n<li><code>icon</code>: slot (optional) -- the fold button&#39;s icon, decorative</li>\n<li><code>children</code>: slot -- the list of rail links</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code></li>\n<li>Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab / Shift+Tab: the fold button, then each link</li>\n<li>Enter / Space: fold or expand; focus stays on the button</li>\n<li>Escape: hide a revealed label, without closing a surrounding dialog or drawer</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>aria-label={label}</code> -- names the navigation landmark</li>\n<li>The fold button&#39;s name is its visible-or-visually-hidden text; no <code>aria-expanded</code>, because folding hides no content</li>\n<li>The revealed copy of a label is <code>aria-hidden=&quot;true&quot;</code>: it repeats the name</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>An application with a handful of top-level destinations used all day, on screens wide enough for a sidebar.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>A website&#39;s header navigation: use <code>navigation-menu</code>.</li>\n<li>Panels on one page: use <code>tab-bar</code>.</li>\n<li>A narrow screen: put the same list, expanded, in a <code>drawer</code>.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;nav&gt;</code>. It ships no CSS, no icons and no text.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.rail-nav[data-state]</code>, <code>.rail-nav-toggle</code>, <code>.rail-nav-toggle-icon</code>, <code>.rail-nav-toggle-label</code>, <code>.rail-nav-tooltip</code>. The reference themes style them.</p>\n<h2>Testing</h2>\n<ul>\n<li>The nav is named and carries <code>data-state</code></li>\n<li>The button folds and expands, renames itself and keeps focus</li>\n<li>Setting <code>expanded</code> from outside changes the state</li>\n<li>Compact, a focused link reveals its label and Escape hides it</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>With more links than fit, the consumer&#39;s CSS makes the rail scroll: <code>recipes/rail-nav/scrolling-sidebar.html</code>.</li>\n<li>Not yet checked with a screen reader.</li>\n<li>Without script the rail stays as rendered: the links work, the fold button does nothing.</li>\n<li>On a touch screen a compact rail reveals no label; offer the expanded rail or a drawer there.</li>\n</ul>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> named by <code>label</code>, with <code>data-state=&quot;expanded&quot;</code> or <code>&quot;compact&quot;</code> for theme CSS</li>\n<li>With <code>collapsible</code> (the default), renders a fold button, <code>rail-nav-toggle</code>, before the content. Its text is <code>collapseLabel</code> while expanded and <code>expandLabel</code> while compact; it is the same element in both, so it keeps focus</li>\n<li>Compact, the button also reveals that text beside it on hover and keyboard focus</li>\n<li><code>expanded</code> is the application&#39;s to read and set: to remember a preference, or to expand the rail and move focus into a search field</li>\n<li>The content is the consumer&#39;s: usually a list of <code>rail-link</code>s</li>\n<li>Handles no routing, breakpoint, storage or search</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"rail-nav\" aria-label=\"a named navigation rail that folds to icons and expands again\">RailNav</div>";
  const svelteSource: string = "// In your Svelte component:\nimport RailNav from \"lily-design-system-svelte-headless/components/RailNav/RailNav.svelte\";\n\n<RailNav>\n  <!-- content -->\n</RailNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import RailNav from \"./RailNav.svelte\";\n  import RailLink from \"../RailLink/RailLink.svelte\";\n  let expanded = $state(true);\n<\/script>\n\n<RailNav\n  label=\"Workspace\"\n  bind:expanded\n  expandLabel=\"Expand navigation\"\n  collapseLabel=\"Collapse navigation\"\n>\n  <ul>\n    <li>\n      <RailLink\n        href=\"#reports\"\n        label=\"Reports\"\n        initials=\"Re\"\n        current\n      />\n    </li>\n    <li>\n      <RailLink\n        href=\"#projects\"\n        label=\"Projects\"\n        initials=\"Pr\"\n      />\n    </li>\n  </ul>\n</RailNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>RailNav — Lily Design System</title>
  <meta name="description" content="RailNav is a named navigation rail that folds to icons and expands again." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/rail-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: rail-nav</li>
      <li>PascalCase: RailNav</li>
      <li>Description: a named navigation rail that folds to icons and expands again</li>
      <li>Purpose: Keeps an application's main destinations beside the page, with their names or as icons only, so the work area can be wider.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .rail-nav</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- names the navigation landmark</li>
      <li>The fold button's name is its visible-or-visually-hidden text; no <code>aria-expanded</code>, because folding hides no content</li>
      <li>The revealed copy of a label is <code>aria-hidden="true"</code>: it repeats the name</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab / Shift+Tab: the fold button, then each link</li>
      <li>Enter / Space: fold or expand; focus stays on the button</li>
      <li>Escape: hide a revealed label, without closing a surrounding dialog or drawer</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name of the navigation</li>
      <li><code>expanded</code>: boolean (default: true) -- bindable. React and Solid: <code>expanded</code> with <code>onExpandedChange</code>, or <code>defaultExpanded</code>. Web Components: the <code>compact</code> attribute and a <code>lily-change</code> event. Blazor: <code>Expanded</code> with <code>ExpandedChanged</code>. Nunjucks and Alpine: see their docs</li>
      <li><code>collapsible</code>: boolean (default: true) -- false renders no fold button, for a rail inside a <code>drawer</code></li>
      <li><code>expandLabel</code>: string (required while collapsible) -- the fold button's text while compact</li>
      <li><code>collapseLabel</code>: string (required while collapsible) -- the fold button's text while expanded</li>
      <li><code>icon</code>: slot (optional) -- the fold button's icon, decorative</li>
      <li><code>children</code>: slot -- the list of rail links</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code></li>
      <li>Closing (fixed): Escape, or the pointer and focus leaving, hides a revealed label</li>
      <li>Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/rail-nav/scrolling-sidebar.html">Rail nav: icon labels in a sidebar that scrolls</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
