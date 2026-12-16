<script lang="ts">
  const intro: string = "<h1>Menu</h1>\n\n<p>A menu is a container for a list of actions or options, using the ARIA menu role with full keyboard navigation support. Menus are typically used for context menus, action menus triggered by buttons, and dropdown menus that present a set of commands or functions. Each item in the menu is a discrete action rather than a selectable option (for selection, use Listbox instead).</p>\n\n<p>The component manages vertical focus movement between menu items via arrow keys, with Home and End keys to jump to the first and last items. The consumer provides menu item elements as children and handles item activation externally.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Actions menu with MenuItem children:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Menu label=\"Actions\"&gt;\n    &lt;MenuItem onclick={() =&gt; handleCut()}&gt;Cut&lt;/MenuItem&gt;\n    &lt;MenuItem onclick={() =&gt; handleCopy()}&gt;Copy&lt;/MenuItem&gt;\n    &lt;MenuItem onclick={() =&gt; handlePaste()}&gt;Paste&lt;/MenuItem&gt;\n&lt;/Menu&gt;</code></pre>\n\n<p>Dynamic actions menu from a list:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Menu label=\"File actions\"&gt;\n    {#each actions as action}\n        &lt;MenuItem onclick={() =&gt; handleAction(action)}&gt;\n            {action.label}\n        &lt;/MenuItem&gt;\n    {/each}\n&lt;/Menu&gt;</code></pre>\n\n<p>Menu with a disabled item:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Menu label=\"Edit\"&gt;\n    &lt;MenuItem onclick={() =&gt; handleUndo()}&gt;Undo&lt;/MenuItem&gt;\n    &lt;MenuItem aria-disabled=\"true\"&gt;Redo&lt;/MenuItem&gt;\n&lt;/Menu&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>\n<li><code>children</code>: slot (required) -- menu item elements to render inside the menu (should have <code>role=\"menuitem\"</code> and <code>tabindex=\"-1\"</code>).</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code>.</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowDown: Moves focus to the next menu item, wrapping to the first item from the last.</li>\n<li>ArrowUp: Moves focus to the previous menu item, wrapping to the last item from the first.</li>\n<li>Home: Moves focus to the first menu item.</li>\n<li>End: Moves focus to the last menu item.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"menu\"</code> -- identifies the container as a menu widget for presenting a list of actions.</li>\n<li><code>aria-label</code> -- provides an accessible name describing the purpose of the menu.</li>\n<li>Child elements should use <code>role=\"menuitem\"</code> with <code>tabindex=\"-1\"</code> for focusable menu items.</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a list of actions or options triggered by a button, such as an actions menu on a record.</li>\n<li>Use when each item is a discrete action (e.g., Cut, Copy, Paste) rather than a selectable option.</li>\n<li>Use for action menus on table rows, card components, or toolbar overflow buttons.</li>\n<li>Use when the menu needs vertical arrow key navigation with wrapping.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for site navigation -- use NavigationMenu instead.</li>\n<li>Do not use for right-click menus -- use ContextMenu instead.</li>\n<li>Do not use for selecting one or more options from a list -- use Listbox instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides the ARIA menu role, keyboard navigation (arrow keys with wrapping, Home, End), and focus management for child menuitem elements. The consumer provides all visual styling, including menu positioning, item appearance, hover states, and animations.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.menu</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>menu</code></li>\n<li>Verify role=\"menu\"` -- identifies the container as a menu widget for presenting a list of actions.</li>\n<li>Verify aria-label` -- provides an accessible name describing the purpose of the menu.</li>\n<li>Verify Child elements should use <code>role=\"menuitem\"</code> with <code>tabindex=\"-1\"</code> for focusable menu items.</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide clear hover and focus indicators for menu items, and group related actions visually with separators when the menu is long.</li>\n<li><strong>Developers</strong>: Ensure each child element uses <code>role=\"menuitem\"</code> with <code>tabindex=\"-1\"</code>. Use the MenuItem component for consistent markup.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"menu\"</code> and an accessible label.</li>\n<li>Uses reactive state to track the <code>menuRef</code> element reference for querying child items.</li>\n<li>Keyboard navigation queries all child elements with <code>[role='menuitem']</code> to build the navigable item list.</li>\n<li>Arrow keys wrap around: pressing ArrowDown on the last item moves focus to the first, and vice versa.</li>\n<li>Home and End keys jump to the first and last menu item respectively.</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization.</li>\n<li>This is a compound component -- pair with MenuItem for individual menu actions.</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Menu is a compound component that contains MenuItem children. Each MenuItem provides <code>role=\"menuitem\"</code> semantics, while Menu provides the <code>role=\"menu\"</code> container with keyboard navigation.</p>\n\n<pre tabindex=\"0\"><code>Menu (role=\"menu\") → MenuItem (role=\"menuitem\")</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>menu-item</code> — one item in a menu</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"menu\" role=\"menu\" aria-label=\"Actions\"><div class=\"menu-item\" role=\"menuitem\">Action 1</div><div class=\"menu-item\" role=\"menuitem\">Action 2</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Menu from \"lily-design-system-svelte-headless/components/Menu/Menu.svelte\";\n\n<Menu>\n  <!-- list children -->\n</Menu>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Menu from \"./Menu.svelte\";\n  import MenuItem from \"../MenuItem/MenuItem.svelte\";\n<\/script>\n\n<Menu label=\"Actions\">\n  <MenuItem onclick={() => console.log(\"Cut\")}>Cut</MenuItem>\n  <MenuItem onclick={() => console.log(\"Copy\")}>Copy</MenuItem>\n  <MenuItem onclick={() => console.log(\"Paste\")}>Paste</MenuItem>\n  <MenuItem onclick={() => console.log(\"Delete\")}>Delete</MenuItem>\n</Menu>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Menu — Lily Design System</title>
  <meta name="description" content="A menu is a container for a list of actions or options, using the ARIA menu role with full keyboard navigation support. Menus are typically used for context menus, action menus triggered by buttons..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/menu/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: menu</li>
      <li>PascalCase: Menu</li>
      <li>Description: a list of actions or options triggered by a button</li>
      <li>Purpose: Offers a short list of actions or choices that the user opens from a button and picks one of, with arrow keys moving through them.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .menu</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="menu"</code> -- identifies the container as a menu widget for presenting a list of actions.</li>
      <li><code>aria-label</code> -- provides an accessible name describing the purpose of the menu.</li>
      <li>Child elements should use <code>role="menuitem"</code> with <code>tabindex="-1"</code> for focusable menu items.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown: Moves focus to the next menu item, wrapping to the first item from the last.</li>
      <li>ArrowUp: Moves focus to the previous menu item, wrapping to the last item from the first.</li>
      <li>Home: Moves focus to the first menu item.</li>
      <li>End: Moves focus to the last menu item.</li>
      <li>A typed letter: moves to the next item whose name starts with it; repeating it cycles</li>
      <li>An item that is hidden or inert is skipped like a disabled one (the Roadmaps audit, 2026-12-16)</li>
      <li>Enter, Space: activate the item, by clicking one that is not natively a button or link</li>
      <li>On an item with a submenu: Enter, Space or ArrowRight opens it on its first item</li>
      <li>In a submenu: ArrowLeft or Escape closes it and returns to its parent item</li>
    </ul>
    <p>### Submenus</p>
    <p>A submenu is the consumer's markup, read from the DOM: an item with <code>aria-haspopup="menu"</code>, <code>aria-expanded="false"</code> and <code>aria-controls</code> naming a <code>role="menu"</code> element with an accessible name, which starts <code>hidden</code>. Clicking the parent toggles it; clicking a leaf or moving focus out of the menu closes every submenu. The menu is one tab stop. All from <code>shared/menu-keys.ts</code>, held to the <code>menu-submenu</code> contract.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>
      <li><code>children</code>: slot (required) -- menu item elements to render inside the menu (should have <code>role="menuitem"</code> and <code>tabindex="-1"</code>).</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code>.</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
      <li>Closing (fixed): ArrowLeft or Escape closes a submenu; the menu itself is the consumer's to close.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
