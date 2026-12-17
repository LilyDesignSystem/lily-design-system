<script lang="ts">
  const intro: string = "<h1>Header</h1>\n\n<p>A header is a headless component that renders a semantic <code>&lt;header&gt;</code> element, providing a landmark region for introductory or navigational content. It is typically positioned at the top of a page or section and contains elements like headings, navigation links, branding, search controls, or call-to-action buttons.</p>\n\n<p>The semantic <code>&lt;header&gt;</code> element helps assistive technologies identify the header region as a landmark, improving navigation for screen reader users. An optional <code>aria-label</code> allows consumers to distinguish between multiple headers on a page.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Header label=\"Service name\"&gt;\n  &lt;nav aria-label=\"Primary navigation\"&gt;\n    &lt;ul&gt;\n      &lt;li&gt;&lt;a href=\"/dashboard\"&gt;Dashboard&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/patients\" aria-current=\"page\"&gt;Patients&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/appointments\"&gt;Appointments&lt;/a&gt;&lt;/li&gt;\n    &lt;/ul&gt;\n  &lt;/nav&gt;\n&lt;/Header&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;!-- Simplified transactional header without navigation --&gt;\n&lt;Header label=\"Register with a GP\"&gt;\n  &lt;span&gt;Register with a GP&lt;/span&gt;\n&lt;/Header&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;!-- Section header with aria-label to distinguish from page header --&gt;\n&lt;Header label=\"Article header\"&gt;\n  &lt;h2&gt;Article Title&lt;/h2&gt;\n  &lt;p&gt;Published on 2024-01-15&lt;/p&gt;\n&lt;/Header&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (default: undefined) -- optional accessible name applied via <code>aria-label</code>, useful for distinguishing multiple headers</li>\n<li><code>children</code>: slot (required) -- content rendered inside the header element</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the header element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard interactions are determined by the content placed inside it by the consumer.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- optionally provides an accessible name for the header landmark, useful when multiple headers exist on a page to help screen reader users distinguish between them</li>\n<li>The <code>&lt;header&gt;</code> element implicitly has <code>role=\"banner\"</code> when it is a direct child of <code>&lt;body&gt;</code>, providing a page-level landmark</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use at the top of every page to identify the service and provide consistent site-wide navigation</li>\n<li>Use to display the service name, logo, and primary navigation links</li>\n<li>Use a simplified header without navigation or search on transactional pages to keep users focused on their task</li>\n<li>Use when the page needs a <code>banner</code> landmark for assistive technology navigation</li>\n<li>Use <code>aria-label</code> to distinguish section headers from the page header when multiple headers exist on a page</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for page-specific content or actions -- Header is for site-wide identification and navigation only</li>\n<li>Do not use sticky or fixed positioning -- it can obscure content that has keyboard focus (WCAG 2.2)</li>\n<li>Do not use as a replacement for NavigationMenu -- Header contains the navigation, but complex menus should use dedicated components</li>\n<li>Do not nest a header directly inside another header</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic <code>&lt;header&gt;</code> element that automatically exposes the <code>banner</code> landmark role (when a direct child of <code>&lt;body&gt;</code>) to assistive technologies. The consumer provides all visual styling including layout, background, typography, and spacing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.header</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;header&gt;</code> element with class <code>header</code></li>\n<li>Verify aria-label={label}` -- optionally provides an accessible name for the header landmark, useful when multiple headers exist on a page to help screen reader users distinguish between them</li>\n<li>Verify The <code>&lt;header&gt;</code> element implicitly has <code>role=\"banner\"</code> when it is a direct child of <code>&lt;body&gt;</code>, providing a page-level landmark</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep the header visually consistent across pages. Include branding and primary navigation prominently. Use a sticky or fixed position for easy access on long pages.</li>\n<li><strong>Developers</strong>: When multiple headers exist on a page, provide the <code>label</code> prop to help screen reader users distinguish between them.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a single <code>&lt;header&gt;</code> element as a semantic landmark</li>\n<li>Uses an optional <code>aria-label</code> to provide an accessible name, which is helpful when a page has multiple header regions</li>\n<li>Uses slot for the <code>children</code> prop</li>\n<li>Spreads <code>restProps</code> onto the header element for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>footer</code> — a page or section footer area</li>\n<li><code>grail-layout-top-header</code> — grail layout top header full width with &lt;header&gt; tag</li>\n<li><code>navigation-menu</code> — a site-wide navigation menu with links</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN header element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/header</li>\n<li>WAI-ARIA Banner Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<header class=\"header\" aria-label=\"Page header\"><h2>Page Title</h2></header>";
  const svelteSource: string = "// In your Svelte component:\nimport Header from \"lily-design-system-svelte-headless/components/Header/Header.svelte\";\n\n<Header>\n  <!-- content -->\n</Header>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Header from \"./Header.svelte\";\n<\/script>\n\n<Header label=\"Site header\">\n  <h1>My Site</h1>\n</Header>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Header — Lily Design System</title>
  <meta name="description" content="A header is a headless component that renders a semantic &lt;header&gt; element, providing a landmark region for introductory or navigational content. It is typically positioned at the top of a page or s..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/header/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: header</li>
      <li>PascalCase: Header</li>
      <li>Description: a page or section header area</li>
      <li>Purpose: Marks the introductory region of a page or section, with its title and navigation.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;header&gt;</li>
      <li>CSS class: .header</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- optionally provides an accessible name for the header landmark, useful when multiple headers exist on a page to help screen reader users distinguish between them</li>
      <li>The <code>&lt;header&gt;</code> element implicitly has <code>role="banner"</code> when it is a direct child of <code>&lt;body&gt;</code>, providing a page-level landmark</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (default: undefined) -- optional accessible name applied via <code>aria-label</code>, useful for distinguishing multiple headers</li>
      <li><code>children</code>: slot (required) -- content rendered inside the header element</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the header element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/staff-density.html">Button: staff density, a 32px compact action beside a 40px standard one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/header/page-header.html">Header: a page header with actions and a notice</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sidebar/app-shell.html">Sidebar: an app shell with navigation, a drawer and complementary content</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
