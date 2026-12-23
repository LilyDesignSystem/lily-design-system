<script lang="ts">
  const intro: string = "<h1>Dropdown Menu</h1>\n\n<p>A dropdown menu triggered by a button that reveals a list of actions or options. This component combines a toggle button with a menu panel, providing a compact way to present multiple actions or choices without taking up permanent screen space. Common use cases include action menus, settings menus, context-sensitive options, and navigation.</p>\n\n<p>The component manages its own focus lifecycle: when the menu opens, focus moves automatically to the first menu item. Arrow key navigation cycles through items with wrapping, and Escape closes the menu. The trigger button communicates its state to assistive technology via <code>aria-haspopup</code> and <code>aria-expanded</code>.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>\"More actions\" dropdown on a card component:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DropdownMenu label=\"More actions\" open={menuOpen}&gt;\n    &lt;MenuItem onclick={() =&gt; handleEdit()}&gt;Edit&lt;/MenuItem&gt;\n    &lt;MenuItem onclick={() =&gt; handleDuplicate()}&gt;Duplicate&lt;/MenuItem&gt;\n    &lt;MenuItem onclick={() =&gt; handleDelete()}&gt;Delete&lt;/MenuItem&gt;\n&lt;/DropdownMenu&gt;</code></pre>\n\n<p>Settings dropdown with dynamic items:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DropdownMenu label=\"Settings\" open={settingsOpen}&gt;\n    {#each settingsOptions as option}\n        &lt;MenuItem onclick={() =&gt; handleOption(option)}&gt;\n            {option.label}\n        &lt;/MenuItem&gt;\n    {/each}\n&lt;/DropdownMenu&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the menu button, also displayed as button text</li>\n<li><code>open</code>: boolean (default: false) -- whether the menu is visible; bindable</li>\n<li><code>children</code>: slot (required) -- menu items, each should have <code>role=\"menuitem\"</code> and <code>tabindex=\"-1\"</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Enter or Space (on button): toggles the menu open/closed</li>\n<li>ArrowDown: moves focus to the next menu item, wraps from last to first</li>\n<li>ArrowUp: moves focus to the previous menu item, wraps from first to last</li>\n<li>Home: moves focus to the first menu item</li>\n<li>End: moves focus to the last menu item</li>\n<li>Escape: closes the menu</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-haspopup=\"true\"</code> -- on the trigger button, indicates it opens a menu</li>\n<li><code>aria-expanded=\"{open}\"</code> -- on the trigger button, communicates whether the menu is currently shown</li>\n<li><code>aria-label=\"{label}\"</code> -- on both the trigger button and the menu, provides an accessible name</li>\n<li><code>role=\"menu\"</code> -- on the menu container, identifies it as a menu widget</li>\n<li><code>role=\"menuitem\"</code> -- expected on each child item provided by the consumer</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a menu that opens below a trigger button, such as a \"More actions\" button.</li>\n<li>Use to present a list of actions or options when screen space is limited.</li>\n<li>Use for settings menus, action menus, or context-sensitive options on cards and rows.</li>\n<li>Use when the menu should appear on click rather than right-click.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for form selections -- use Select or Combobox instead.</li>\n<li>Do not use for navigation -- use NavigationMenu instead.</li>\n<li>Do not use when the menu should appear on right-click -- use ContextMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a trigger <code>&lt;button&gt;</code> with <code>aria-haspopup</code> and <code>aria-expanded</code>, a <code>&lt;div&gt;</code> menu container with <code>role=\"menu\"</code>, automatic focus management (first item on open), full arrow key navigation with wrapping, Home/End support, and Escape dismissal. The consumer provides all visual styling, positioning, animation, and menu item content.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.dropdown-menu</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>dropdown-menu</code></li>\n<li>Verify aria-label=\"{label}\"` -- on both the trigger button and the menu, provides an accessible name</li>\n<li>Verify role=\"menu\"` -- on the menu container, identifies it as a menu widget</li>\n<li>Verify role=\"menuitem\"` -- expected on each child item provided by the consumer</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the menu directly below the trigger button. Keep the menu width consistent and avoid overly long item labels. Use separators for grouping related actions.</li>\n<li><strong>Developers</strong>: Ensure each child element has <code>role=\"menuitem\"</code> and <code>tabindex=\"-1\"</code>. Return focus to the trigger button after the menu closes.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a wrapper <code>&lt;div&gt;</code> containing a <code>&lt;button&gt;</code> trigger and a conditionally rendered menu <code>&lt;div&gt;</code></li>\n<li>Supports two-way binding on the <code>open</code> prop with the parent</li>\n<li>Uses reactive state to track the <code>menuRef</code> DOM reference for querying menu items</li>\n<li>Uses <code>$effect()</code> to auto-focus the first <code>[role=\"menuitem\"]</code> element when the menu opens</li>\n<li>Menu items are discovered dynamically via <code>querySelectorAll(\"[role='menuitem']\")</code></li>\n<li>ArrowDown/ArrowUp navigation wraps around from last to first and first to last</li>\n<li>Home and End keys jump to first and last menu items respectively</li>\n<li>Escape key closes the menu</li>\n<li>The trigger button displays the <code>label</code> text and uses it as <code>aria-label</code></li>\n<li>Spreads <code>restProps</code> onto the outer wrapper <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>menu-item</code> — one item in a menu</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/</li>\n<li>WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu</li>\n<li>WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"dropdown-menu\" role=\"menu\" aria-label=\"Options\"><div role=\"menuitem\">Option 1</div><div role=\"menuitem\">Option 2</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport DropdownMenu from \"lily-design-system-svelte-headless/components/DropdownMenu/DropdownMenu.svelte\";\n\n<DropdownMenu>\n  <!-- list children -->\n</DropdownMenu>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DropdownMenu from \"./DropdownMenu.svelte\";\n  let open = $state(false);\n<\/script>\n\n<DropdownMenu\n  label=\"Options\"\n  bind:open\n>\n  <button\n    type=\"button\"\n    role=\"menuitem\"\n    tabindex=\"-1\"\n  >\n    Edit\n  </button>\n  <button\n    type=\"button\"\n    role=\"menuitem\"\n    tabindex=\"-1\"\n  >\n    Duplicate\n  </button>\n  <button\n    type=\"button\"\n    role=\"menuitem\"\n    tabindex=\"-1\"\n  >\n    Delete\n  </button>\n</DropdownMenu>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Dropdown Menu — Lily Design System</title>
  <meta name="description" content="A dropdown menu triggered by a button that reveals a list of actions or options. This component combines a toggle button with a menu panel, providing a compact way to present multiple actions or ch..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/dropdown-menu/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: dropdown-menu</li>
      <li>PascalCase: DropdownMenu</li>
      <li>Description: a menu that opens below a trigger button</li>
      <li>Purpose: Offers actions for one object from a trigger button, opening below it and closing when one is chosen or the user presses Escape.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .dropdown-menu</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-haspopup="true"</code> -- on the trigger button, indicates it opens a menu</li>
      <li><code>aria-expanded="&#123;open&#125;"</code> -- on the trigger button, communicates whether the menu is currently shown</li>
      <li><code>aria-label="&#123;label&#125;"</code> -- on both the trigger button and the menu, provides an accessible name</li>
      <li><code>role="menu"</code> -- on the menu container, identifies it as a menu widget</li>
      <li><code>role="menuitem"</code> -- expected on each child item provided by the consumer</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter or Space (on button): toggles the menu open/closed, opening on the checked item or the first (tasks.md P85-T8)</li>
      <li>ArrowDown (on button): opens the menu on the checked item or the first; ArrowUp (on button): opens it on the last</li>
      <li>A pointer opening focuses the menu itself; ArrowDown then moves to the first item, ArrowUp to the last</li>
      <li>ArrowDown: moves focus to the next menu item, wraps from last to first</li>
      <li>ArrowUp: moves focus to the previous menu item, wraps from first to last</li>
      <li>Home: moves focus to the first menu item</li>
      <li>End: moves focus to the last menu item</li>
      <li>Escape: closes the menu</li>
      <li>Tab and Shift+Tab: close the menu, and focus goes on from the button, to the control after it or before it (APG menu button; tasks.md P87-T16)</li>
      <li>A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)</li>
      <li>The arrows, Home, End, type-ahead and opening skip an item that is <code>aria-disabled="true"</code>, disabled, hidden or inert, or in a nested submenu; Enter and Space never click a disabled item. With every item unavailable, opening focuses the menu itself and Escape still closes it (the Roadmaps audit, 2026-12-16; tasks.md P85-T17)</li>
      <li>Enter or Space on an item: activates it and closes the menu, and a click on an item closes it too; focus returns to what opened it (APG menu button; tasks.md P75-T2a; every catalog)</li>
      <li>Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger (the component focuses it itself when focus is in the menu, in every catalog since tasks.md P96-T35, and leaves focus an item's action moved elsewhere: in WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu; tasks.md P96-T26); a press elsewhere leaves it where the person pressed (on <code>&lt;body&gt;</code> after plain text, and in WebKit after a control). The table is in <code>components/popover/spec/index.md</code>.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the menu button, also displayed as button text</li>
      <li><code>subjectLabel</code>: string (optional) -- whose record or what the menu acts on, in the consumer's words ("Ada Lovelace, blood pressure 3 Nov"). Rendered as a non-interactive first part, <code>&lt;div class="dropdown-menu-subject" role="none"&gt;</code>, which names the menu through <code>aria-labelledby</code> in place of <code>label</code> (spec/lessons/zoblocks; the consequence tiers are in docs/patterns/healthcare)</li>
      <li><code>open</code>: boolean (default: false) -- whether the menu is visible; bindable</li>
      <li><code>trigger</code>: snippet (optional) -- the trigger button's content in place of <code>label</code>'s text: an icon, a visually hidden label, or an endonym with its own <code>lang</code>; <code>label</code> still names the button (a node in React and Solid, the <code>trigger</code> slot in Vue, an element marked <code>trigger</code> in Angular, a child with <code>slot="trigger"</code> in Web Components, <code>Trigger</code> in Blazor; the button's own content in HTML, Alpine and Nunjucks; tasks.md P85-T8)</li>
      <li><code>initialFocus</code>: "checked" | "first" (default "checked") -- where Enter, Space or ArrowDown opens the menu: the checked item or else the first, or always the first, for actions followed by a group of choices (tasks.md P85-T8)</li>
      <li><code>triggerAttributes</code>: object (optional) -- more attributes for <code>.dropdown-menu-trigger</code> (<code>disabled</code>, <code>data-*</code>, a class, a style with <code>anchor-name</code>); its class joins the hook, its <code>onclick</code> and <code>onkeydown</code> run after the component's, and the ARIA and popover attributes stay the component's</li>
      <li><code>popupAttributes</code>: object (optional) -- more attributes for <code>.dropdown-menu-popup</code> (a style with <code>position-anchor</code>); its class joins the hook</li>
      <li>Anchoring: a keyboard opening passes the trigger to <code>showPopover(&#123; source &#125;)</code>, so the trigger is the popup's implicit anchor however it opens, and <code>position-area</code> places it under the button</li>
      <li><code>children</code>: slot (required) -- menu items, each should have <code>role="menuitem"</code> and <code>tabindex="-1"</code></li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
      <li>Closing (fixed): Escape and a click outside close it (<code>popover="auto"</code>).</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
