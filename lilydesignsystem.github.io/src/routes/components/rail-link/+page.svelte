<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>RailLink</h1>\n<p>RailLink is a link in a navigation rail: an icon or initials with its label, one native link in both states.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;li&gt;\n  &lt;RailLink\n    href=&quot;/roadmaps&quot;\n    label=&quot;Roadmaps&quot;\n    initials=&quot;Ro&quot;\n    current\n  /&gt;\n&lt;/li&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>href</code>: string (required) -- where the link goes</li>\n<li><code>label</code>: string (required) -- the destination&#39;s full name</li>\n<li><code>initials</code>: string (optional) -- shown as the icon without one, decorative</li>\n<li><code>current</code>: boolean (default: false) -- this is the current page</li>\n<li><code>icon</code>: slot (optional) -- decorative. Web Components: the element&#39;s children. Nunjucks: <code>iconHtml</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;a&gt;</code>. Angular: <code>target</code> and <code>rel</code></li>\n<li>Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab / Shift+Tab: move to the link</li>\n<li>Enter: follow it</li>\n<li>Escape: hide a revealed label, without closing a surrounding dialog or drawer</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>The link&#39;s name is the label, in both states</li>\n<li><code>aria-current=&quot;page&quot;</code> when <code>current</code></li>\n<li>The icon and the revealed copy are <code>aria-hidden=&quot;true&quot;</code></li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>A destination in a <code>rail-nav</code>, including the same list shown expanded in a <code>drawer</code>.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>A link in running text: write an <code>&lt;a&gt;</code>.</li>\n<li>A button that does something: use <code>icon-button</code> with a <code>tooltip</code>.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;a&gt;</code>. It ships no CSS, no icons and no text.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.rail-link[aria-current]</code>, <code>.rail-link-icon</code>, <code>.rail-link-label</code>, <code>.rail-link-tooltip</code>. The reference themes style them.</p>\n<h2>Testing</h2>\n<ul>\n<li>One link, named by the label, with the icon hidden from assistive technology</li>\n<li><code>current</code> sets <code>aria-current=&quot;page&quot;</code></li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Renders two elements, the link and its hidden revealed label, so put each in its own list item.</li>\n</ul>\n<h3>Disabled links and link look-alikes</h3>\n<p>A link has no disabled state: the <code>disabled</code> attribute has no effect. Prefer not rendering an unavailable destination. When it must remain visible, set <code>aria-disabled=&quot;true&quot;</code>, omit <code>href</code> (or guard every pointer and keyboard activation if the URL must remain), and use <code>tabindex=&quot;-1&quot;</code> so it is not a misleading tab stop.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders one native <code>&lt;a href&gt;</code>, the same element expanded and compact, so opening in a new tab, copying the address and every other link behaviour stay the browser&#39;s</li>\n<li>Holds a <code>rail-link-icon</code> (the icon, or else <code>initials</code>) and a <code>rail-link-label</code>; the theme hides the label visually while compact, never with <code>display: none</code></li>\n<li>Inside a compact <code>rail-nav</code>, reveals the label beside it on hover and keyboard focus (a sibling <code>rail-link-tooltip</code>); expanded, or outside a rail, it reveals nothing</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"rail-link\" aria-label=\"a link in a navigation rail: an icon or initials with its label, one native link in both states\">RailLink</div>";
  const svelteSource: string = "// In your Svelte component:\nimport RailLink from \"lily-design-system-svelte-headless/components/RailLink/RailLink.svelte\";\n\n<RailLink>\n  <!-- content -->\n</RailLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import RailLink from \"./RailLink.svelte\";\n  import RailNav from \"../RailNav/RailNav.svelte\";\n<\/script>\n\n<RailNav\n  label=\"Workspace\"\n  expanded={false}\n  collapsible={false}\n>\n  <ul>\n    <li>\n      <RailLink\n        href=\"#reports\"\n        label=\"Reports\"\n        initials=\"Re\"\n        current\n      />\n    </li>\n    <li>\n      <RailLink\n        href=\"#projects\"\n        label=\"Projects\"\n        initials=\"Pr\"\n      />\n    </li>\n  </ul>\n</RailNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>RailLink — Lily Design System</title>
  <meta name="description" content="RailLink is a link in a navigation rail: an icon or initials with its label, one native link in both states." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/rail-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: rail-link</li>
      <li>PascalCase: RailLink</li>
      <li>Description: a link in a navigation rail: an icon or initials with its label, one native link in both states</li>
      <li>Purpose: One destination in a rail-nav, keeping its full name whether the label is shown or only its icon.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .rail-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>The link's name is the label, in both states</li>
      <li><code>aria-current="page"</code> when <code>current</code></li>
      <li>The icon and the revealed copy are <code>aria-hidden="true"</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab / Shift+Tab: move to the link</li>
      <li>Enter: follow it</li>
      <li>Escape: hide a revealed label, without closing a surrounding dialog or drawer</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (required) -- where the link goes</li>
      <li><code>label</code>: string (required) -- the destination's full name</li>
      <li><code>initials</code>: string (optional) -- shown as the icon without one, decorative</li>
      <li><code>current</code>: boolean (default: false) -- this is the current page</li>
      <li><code>icon</code>: slot (optional) -- decorative. Web Components: the element's children. Nunjucks: <code>iconHtml</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;a&gt;</code>. Angular: <code>target</code> and <code>rel</code></li>
      <li>Closing (fixed): Escape, or the pointer and focus leaving, hides a revealed label</li>
      <li>Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/rail-nav/scrolling-sidebar.html">Rail nav: icon labels in a sidebar that scrolls</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
