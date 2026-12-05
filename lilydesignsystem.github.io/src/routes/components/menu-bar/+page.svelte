<script lang="ts">
  const intro: string = "<h1>Menu Bar</h1>\n\n<p>A menu bar is a horizontal menu container using the ARIA menubar role, typically found at the top of an application window. It provides left/right arrow key navigation between top-level menu items, mimicking the behavior of desktop application menu bars (e.g., File, Edit, View). Each top-level item may open a submenu or trigger an action directly.</p>\n\n<p>The component manages horizontal focus movement between menu items, with Home and End keys to jump to the first and last items. The consumer provides menu bar item elements as children and handles submenu display and item activation externally.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Desktop-style application menu bar:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MenuBar label=\"Application menu\"&gt;\n    &lt;MenuBarButton onclick={() =&gt; openSubmenu('file')}&gt;File&lt;/MenuBarButton&gt;\n    &lt;MenuBarButton onclick={() =&gt; openSubmenu('edit')}&gt;Edit&lt;/MenuBarButton&gt;\n    &lt;MenuBarButton onclick={() =&gt; openSubmenu('view')}&gt;View&lt;/MenuBarButton&gt;\n    &lt;MenuBarButton onclick={() =&gt; openSubmenu('help')}&gt;Help&lt;/MenuBarButton&gt;\n&lt;/MenuBar&gt;</code></pre>\n\n<p>Dynamic menu bar from a configuration list:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MenuBar label=\"Main menu\"&gt;\n    {#each menuItems as item}\n        &lt;MenuBarButton onclick={() =&gt; openSubmenu(item)}&gt;\n            {item.label}\n        &lt;/MenuBarButton&gt;\n    {/each}\n&lt;/MenuBar&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>\n<li><code>children</code>: slot (required) -- menu bar item elements to render (should have <code>role=\"menuitem\"</code> and <code>tabindex=\"-1\"</code>).</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code>.</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowRight: Moves focus to the next menu bar item, wrapping to the first item from the last.</li>\n<li>ArrowLeft: Moves focus to the previous menu bar item, wrapping to the last item from the first.</li>\n<li>Home: Moves focus to the first menu bar item.</li>\n<li>End: Moves focus to the last menu bar item.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"menubar\"</code> -- identifies the container as a horizontal menu bar widget.</li>\n<li><code>aria-label</code> -- provides an accessible name describing the purpose of the menu bar.</li>\n<li>Child elements should use <code>role=\"menuitem\"</code> with <code>tabindex=\"-1\"</code> for focusable menu bar items.</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a horizontal bar of menu triggers, like a desktop application menu bar (File, Edit, View).</li>\n<li>Use when each entry may open a submenu or trigger an action directly.</li>\n<li>Use in desktop-style web applications that mimic native application chrome.</li>\n<li>Use when horizontal left/right arrow key navigation is needed between top-level menu entries.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for tab-style navigation -- use TabBar instead.</li>\n<li>Do not use for tool actions -- use ToolBar instead.</li>\n<li>Do not use for simple navigation links -- use NavigationMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides the ARIA menubar role with horizontal keyboard navigation (ArrowLeft/ArrowRight with wrapping, Home, End) and focus management for child menuitem elements. The consumer provides all visual styling, including bar layout, item appearance, submenu triggers, and hover states.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.menu-bar</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>menu-bar</code></li>\n<li>Verify role=\"menubar\"` -- identifies the container as a horizontal menu bar widget.</li>\n<li>Verify aria-label` -- provides an accessible name describing the purpose of the menu bar.</li>\n<li>Verify Child elements should use <code>role=\"menuitem\"</code> with <code>tabindex=\"-1\"</code> for focusable menu bar items.</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Design menu bar items with consistent sizing and spacing, and provide clear visual indicators for items that open submenus (e.g., a downward arrow).</li>\n<li><strong>Developers</strong>: Use ArrowLeft/ArrowRight for horizontal navigation. Pair with MenuBarItem for individual entries that provide <code>role=\"menuitem\"</code> semantics.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"menubar\"</code> and an accessible label.</li>\n<li>Uses reactive state to track the <code>barRef</code> element reference for querying child items.</li>\n<li>Keyboard navigation queries all child elements with <code>[role='menuitem']</code> to build the navigable item list.</li>\n<li>Uses ArrowLeft/ArrowRight (horizontal) instead of ArrowUp/ArrowDown (vertical) to match the horizontal orientation.</li>\n<li>Arrow keys wrap around: pressing ArrowRight on the last item moves focus to the first, and vice versa.</li>\n<li>Home and End keys jump to the first and last menu bar item respectively.</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization.</li>\n<li>This is a compound component -- pair with MenuBarItem for individual menu bar entries.</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>MenuBar is a compound component that contains MenuBarItem children. MenuBar provides <code>role=\"menubar\"</code> with horizontal keyboard navigation, while each MenuBarItem provides <code>role=\"menuitem\"</code> semantics.</p>\n\n<pre tabindex=\"0\"><code>MenuBar (role=\"menubar\") → MenuBarItem (role=\"menuitem\")</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>menu-bar-button</code> — one item in a menu bar</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Menu Bar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"menu-bar\" role=\"menubar\" aria-label=\"Application\"><button class=\"menu-bar-button\" role=\"menuitem\">File</button><button class=\"menu-bar-button\" role=\"menuitem\">Edit</button></div>";
  const svelteSource: string = "// In your Svelte component:\nimport MenuBar from \"lily-design-system-svelte-headless/components/MenuBar/MenuBar.svelte\";\n\n<MenuBar>\n  <!-- list children -->\n</MenuBar>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MenuBar from \"./MenuBar.svelte\";\n  import MenuBarButton from \"../MenuBarButton/MenuBarButton.svelte\";\n<\/script>\n\n<MenuBar label=\"Main menu\">\n  <MenuBarButton>File</MenuBarButton>\n  <MenuBarButton>Edit</MenuBarButton>\n  <MenuBarButton>View</MenuBarButton>\n  <MenuBarButton>Window</MenuBarButton>\n  <MenuBarButton>Help</MenuBarButton>\n</MenuBar>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Menu Bar — Lily Design System</title>
  <meta name="description" content="A menu bar is a horizontal menu container using the ARIA menubar role, typically found at the top of an application window. It provides left/right arrow key navigation between top-level menu items,..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/menu-bar/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: menu-bar</li>
      <li>PascalCase: MenuBar</li>
      <li>Description: a horizontal bar of menu triggers</li>
      <li>Purpose: Offers a row of menus across the top of an application, as a desktop program does.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .menu-bar</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="menubar"</code> -- identifies the container as a horizontal menu bar widget.</li>
      <li><code>aria-label</code> -- provides an accessible name describing the purpose of the menu bar.</li>
      <li>Child elements should use <code>role="menuitem"</code> with <code>tabindex="-1"</code> for focusable menu bar items.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowRight: Moves focus to the next menu bar item, wrapping to the first item from the last.</li>
      <li>ArrowLeft: Moves focus to the previous menu bar item, wrapping to the last item from the first.</li>
      <li>Home: Moves focus to the first menu bar item.</li>
      <li>End: Moves focus to the last menu bar item.</li>
    </ul>
    <ul>
      <li>A typed letter: moves to the next item whose name starts with it; repeating it cycles</li>
      <li>On an item with a submenu: ArrowDown, Enter or Space opens it on its first item, ArrowUp on its last</li>
      <li>In a submenu: ArrowDown and ArrowUp move; Escape closes it and returns to its parent; ArrowRight and ArrowLeft close it and move along the bar</li>
    </ul>
    <p>The arrows swap in right-to-left. A submenu's markup is as in [Menu](../menu/). The bar is one tab stop. Held to the <code>menubar-submenu</code> contract.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>
      <li><code>children</code>: slot (required) -- menu bar item elements to render (should have <code>role="menuitem"</code> and <code>tabindex="-1"</code>).</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code>.</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
      <li>Closing (fixed): Escape, ArrowLeft or ArrowRight closes an open submenu.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
