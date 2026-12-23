<script lang="ts">
  const intro: string = "<h1>Listbox</h1>\n\n<p>A listbox presents a list of selectable options using the ARIA listbox role, with full keyboard navigation support. It is used when users need to select one or more items from a visible list, as opposed to a dropdown select. Common use cases include settings panels, filter selections, multi-select interfaces, and any scenario where all options should be visible simultaneously.</p>\n\n<p>The component manages focus movement between options via arrow keys, with Home and End keys to jump to the first and last items. The consumer provides option elements as children and handles selection state externally.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Priority level selector:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Listbox label=\"Select priority\"&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"true\"&gt;High&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"false\"&gt;Medium&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"false\"&gt;Low&lt;/div&gt;\n&lt;/Listbox&gt;</code></pre>\n\n<p>Department filter in a settings panel:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Listbox label=\"Filter by department\"&gt;\n    {#each departments as dept}\n        &lt;div\n            role=\"option\"\n            tabindex=\"-1\"\n            aria-selected={selectedDept === dept}\n            onclick={() =&gt; selectedDept = dept}\n        &gt;\n            {dept}\n        &lt;/div&gt;\n    {/each}\n&lt;/Listbox&gt;</code></pre>\n\n<p>Theme selection with visible options:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Listbox label=\"Choose a theme\"&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"false\"&gt;Light&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"false\"&gt;Dark&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" aria-selected=\"true\"&gt;System&lt;/div&gt;\n&lt;/Listbox&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>\n<li><code>children</code>: slot (required) -- option elements to render inside the listbox (should have <code>role=\"option\"</code> and <code>tabindex=\"-1\"</code>).</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the container <code>&lt;div&gt;</code>.</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowDown: Moves focus to the next option, wrapping to the first option from the last.</li>\n<li>ArrowUp: Moves focus to the previous option, wrapping to the last option from the first.</li>\n<li>Home: Moves focus to the first option.</li>\n<li>End: Moves focus to the last option.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"listbox\"</code> -- identifies the container as a listbox widget for selecting from a list of options.</li>\n<li><code>aria-label</code> -- provides an accessible name describing the purpose of the listbox.</li>\n<li>Child elements should use <code>role=\"option\"</code> and optionally <code>aria-selected</code> to indicate selection state.</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use Listbox when users need to select one or more items from a visible list of options, such as filter panels or settings.</li>\n<li>Use Listbox instead of a Select when all options should be visible simultaneously without opening a dropdown.</li>\n<li>Use Listbox for preference or settings panels where the user chooses from a short to medium list.</li>\n<li>Use Listbox for multi-select interfaces where users need to see all available options at once.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use Listbox for dropdown selection where space is limited -- use Select or Combobox instead.</li>\n<li>Do not use Listbox for checkable items with independent on/off states -- use CheckboxGroup instead.</li>\n<li>Do not use Listbox for very long option lists that benefit from type-ahead filtering -- use Combobox instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides the ARIA listbox role, keyboard navigation (arrow keys, Home, End with wrapping), and focus management for child option elements. The consumer provides all visual styling, including option appearance, selected-state highlighting, scrolling behavior, and focus indicators.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.listbox</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>listbox</code></li>\n<li>Verify role=\"listbox\"` -- identifies the container as a listbox widget for selecting from a list of options.</li>\n<li>Verify aria-label` -- provides an accessible name describing the purpose of the listbox.</li>\n<li>Verify Child elements should use <code>role=\"option\"</code> and optionally <code>aria-selected</code> to indicate selection state.</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide clear visual distinction for the selected and focused option states, using both color and a non-color indicator to support color-blind users.</li>\n<li><strong>Developers</strong>: Ensure each child option uses <code>role=\"option\"</code> with <code>tabindex=\"-1\"</code> and manage <code>aria-selected</code> on options to reflect the current selection state.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"listbox\"</code> and an accessible label.</li>\n<li>Uses reactive state to track the <code>listRef</code> element reference for querying child options.</li>\n<li>Keyboard navigation queries all child elements with <code>[role='option']</code> to build the navigable item list.</li>\n<li>Arrow keys wrap around: pressing ArrowDown on the last item moves focus to the first, and vice versa.</li>\n<li>Home and End keys jump to the first and last option respectively.</li>\n<li>Spreads <code>restProps</code> onto the container for consumer customization.</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>select</code> — a dropdown select element for choosing one option</li>\n<li><code>combobox</code> — a text input combined with a dropdown list for filtering options</li>\n<li><code>option</code> — an option element within a select dropdown</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"listbox\" role=\"listbox\" aria-label=\"Options\"><div role=\"option\" aria-selected=\"true\">Option A</div><div role=\"option\">Option B</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Listbox from \"lily-design-system-svelte-headless/components/Listbox/Listbox.svelte\";\n\n<Listbox>\n  <!-- content -->\n</Listbox>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Listbox from \"./Listbox.svelte\";\n<\/script>\n\n<Listbox label=\"Fruits\">\n  <div\n    role=\"option\"\n    aria-selected=\"false\"\n    tabindex=\"0\"\n  >\n    Apple\n  </div>\n  <div\n    role=\"option\"\n    aria-selected=\"false\"\n    tabindex=\"-1\"\n  >\n    Banana\n  </div>\n  <div\n    role=\"option\"\n    aria-selected=\"false\"\n    tabindex=\"-1\"\n  >\n    Cherry\n  </div>\n  <div\n    role=\"option\"\n    aria-selected=\"false\"\n    tabindex=\"-1\"\n  >\n    Durian\n  </div>\n</Listbox>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Listbox — Lily Design System</title>
  <meta name="description" content="A listbox presents a list of selectable options using the ARIA listbox role, with full keyboard navigation support. It is used when users need to select one or more items from a visible list, as op..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/listbox/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: listbox</li>
      <li>PascalCase: Listbox</li>
      <li>Description: a list of selectable options with keyboard navigation</li>
      <li>Purpose: Lets people choose one or several options from a visible list, with arrow-key navigation.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .listbox</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="listbox"</code> -- identifies the container as a listbox widget for selecting from a list of options.</li>
      <li><code>aria-label</code> -- provides an accessible name describing the purpose of the listbox.</li>
      <li>Child elements should use <code>role="option"</code> and optionally <code>aria-selected</code> to indicate selection state.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown: Moves focus to the next option, wrapping to the first option from the last.</li>
      <li>ArrowUp: Moves focus to the previous option, wrapping to the last option from the first.</li>
      <li>Home: Moves focus to the first option.</li>
      <li>End: Moves focus to the last option.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code>.</li>
      <li><code>children</code>: slot (required) -- option elements to render inside the listbox (should have <code>role="option"</code> and <code>tabindex="-1"</code>).</li>
      <li><code>as</code>: string (default: <code>"div"</code>) -- the root element. The pickers set <code>"ul"</code> for their <code>&lt;ul class="&#123;helper&#125;-list"&gt;</code>; Blazor and Nunjucks always render <code>&lt;ul&gt;</code>.</li>
      <li><code>baseClass</code>: string (default: <code>"listbox"</code>) -- the base class token, replaced outright (not appended), for a helper whose contract needs its own class.</li>
      <li><code>navigation</code>: <code>"roving-focus"</code> | <code>"active-descendant"</code> (default: <code>"roving-focus"</code>) -- options take focus in turn, or focus stays on the listbox and <code>aria-activedescendant</code> names the active option.</li>
      <li><code>activeIndex</code>: number (default: <code>-1</code>; bindable) -- the active option in active-descendant mode; -1 is none.</li>
      <li><code>clamp</code>: boolean (default: <code>false</code>) -- arrow keys stop at the first and last option instead of wrapping (active-descendant mode).</li>
      <li><code>typeahead</code>: boolean (default: <code>false</code>) -- printable characters move to the next option whose label starts with them (active-descendant mode).</li>
      <li><code>pageSize</code>: number (default: <code>10</code>) -- how far PageUp and PageDown move (active-descendant mode).</li>
      <li><code>onActivate</code>: (index: number) =&gt; void -- Enter or Space on the active option (active-descendant mode).</li>
      <li><code>onEscape</code>: () =&gt; void -- Escape pressed (active-descendant mode).</li>
      <li><code>onTabOut</code>: (event: KeyboardEvent) =&gt; void -- Tab pressed, before focus moves; Tab is never prevented (active-descendant mode).</li>
      <li><code>ref</code>: HTMLElement (bindable) -- the rendered root element.</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the root element.</li>
      <li>Wrapping (<code>clamp</code>, default false): arrows wrap; with <code>clamp</code> they stop at the ends (active-descendant navigation).</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
