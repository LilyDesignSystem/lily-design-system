<script lang="ts">
  const intro: string = "<h1>Tree Select</h1>\n\n<p>A tree select is a select dropdown showing a tree of hierarchical options. It exposes a trigger button and a panel that holds tree-shaped options.</p>\n\n<p>Use it for hierarchical selection where the options form a tree (e.g., organizational unit, category, file system path) and the user selects one or many leaves or branches.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeSelect\n  label=\"Select category\"\n  expanded={isOpen}\n  value={selectedLabel}\n  placeholder=\"Choose…\"\n  onclick={togglePanel}\n&gt;\n  &lt;ul role=\"tree\"&gt;...&lt;/ul&gt;\n&lt;/TreeSelect&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeSelect\n  label=\"Select multiple departments\"\n  multiple\n  expanded={isOpen}\n  value={selectedNames}\n  onclick={togglePanel}\n&gt;\n  &lt;ul role=\"tree\" aria-multiselectable=\"true\"&gt;...&lt;/ul&gt;\n&lt;/TreeSelect&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label on the combobox</li>\n<li><code>expanded</code>: boolean (default: false) -- whether the tree panel is open</li>\n<li><code>disabled</code>: boolean (default: false) -- disable the trigger button</li>\n<li><code>multiple</code>: boolean (default: false) -- allow multiple selection (sets aria-multiselectable)</li>\n<li><code>placeholder</code>: string (optional) -- placeholder text on the trigger</li>\n<li><code>value</code>: string (optional) -- formatted display value</li>\n<li><code>onclick</code> / <code>onClick</code>: callback (optional) -- trigger click handler</li>\n<li><code>children</code>: slot -- tree content (typically TreeNav/TreeList)</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the trigger</li>\n<li>Enter / Space: Toggle the panel (consumer handler)</li>\n<li>Arrow keys: Consumer-supplied tree navigation inside the panel</li>\n<li>Escape: Consumer should close the panel and return focus to the trigger</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"combobox\"</code> on the container</li>\n<li><code>aria-haspopup=\"tree\"</code> indicates the panel contains tree-shaped options</li>\n<li><code>aria-expanded</code> reflects the <code>expanded</code> prop</li>\n<li><code>aria-label</code> is the entire accessible name (required)</li>\n<li><code>aria-multiselectable=\"true\"</code> is set on the container only when <code>multiple</code> is true</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when the option set is naturally hierarchical and benefits from a tree presentation.</li>\n<li>Use when the user must select one or more nodes anywhere in the hierarchy.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for flat lists — use Select or Combobox.</li>\n<li>Do not use when only path-style selection is needed — use Cascader.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders semantic combobox markup with no styling. The consumer is responsible for opening/closing the panel, focus management, keyboard navigation, and the visual treatment.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets <code>tree-select</code>, <code>tree-select-trigger</code>, and <code>tree-select-panel</code>. Provide visible focus rings, disabled state styling, and a clear distinction between the collapsed and expanded states.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tree-select</code></li>\n<li>Verify <code>role=\"combobox\"</code> and <code>aria-haspopup=\"tree\"</code> are set</li>\n<li>Verify <code>aria-expanded</code> reflects the <code>expanded</code> prop</li>\n<li>Verify <code>aria-label</code> equals the <code>label</code> prop</li>\n<li>Verify <code>aria-multiselectable=\"true\"</code> is set only when <code>multiple</code> is true</li>\n<li>Verify the trigger button is disabled when <code>disabled</code> is true</li>\n<li>Verify the panel is <code>hidden</code> when <code>expanded</code> is false</li>\n<li>Verify children render inside the panel</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Show selected values clearly on the trigger. For multiple selection, consider a chip/tag list.</li>\n<li><strong>Developers</strong>: Manage <code>expanded</code> state externally. Use a TreeNav/TreeList in the panel to provide proper ARIA tree semantics.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"combobox\"</code>, <code>aria-haspopup=\"tree\"</code>, <code>aria-expanded</code>, <code>aria-label</code></li>\n<li>Sets <code>aria-multiselectable</code> on the container when <code>multiple</code> is true</li>\n<li>The trigger is a native <code>&lt;button class=\"tree-select-trigger\" type=\"button\"&gt;</code></li>\n<li>The panel is a <code>&lt;div class=\"tree-select-panel\"&gt;</code> with <code>hidden</code> toggled by <code>expanded</code></li>\n<li><code>label</code> is <strong>required</strong> and sets <code>aria-label</code> on the combobox</li>\n<li>Children typically include a TreeNav/TreeList component</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>combobox</code> — a text input combined with a dropdown list for filtering options</li>\n<li><code>tree-nav</code> — a hierarchical navigation with expandable branches</li>\n<li><code>select</code> — a dropdown select element for choosing one option</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/</li>\n<li>WAI-ARIA Tree Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/</li>\n<li>Ant Design TreeSelect: https://ant.design/components/tree-select</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tree-select\" aria-label=\"a select dropdown showing a tree of hierarchical options\">TreeSelect</div>";
  const svelteSource: string = "// In your Svelte component:\nimport TreeSelect from \"lily-design-system-svelte-headless/components/TreeSelect/TreeSelect.svelte\";\n\n<TreeSelect>\n  <!-- content -->\n</TreeSelect>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TreeSelect from \"./TreeSelect.svelte\";\n  let expanded = $state(false);\n  let value = $state<string>();\n<\/script>\n\n<TreeSelect\n  multiple\n  label=\"Topics\"\n  placeholder=\"Choose topics\"\n  onSelect={({ selected }) => (value = selected.join(\", \") || undefined)}\n  {value}\n  bind:expanded\n>\n  <ul\n    role=\"tree\"\n    aria-label=\"Topics\"\n  >\n    <li\n      role=\"treeitem\"\n      aria-selected=\"false\"\n      tabindex=\"-1\"\n    >\n      Arts\n    </li>\n    <li\n      role=\"treeitem\"\n      aria-selected=\"false\"\n      tabindex=\"-1\"\n    >\n      Science\n    </li>\n  </ul>\n</TreeSelect>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tree Select — Lily Design System</title>
  <meta name="description" content="A tree select is a select dropdown showing a tree of hierarchical options. It exposes a trigger button and a panel that holds tree-shaped options." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tree-select/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tree-select</li>
      <li>PascalCase: TreeSelect</li>
      <li>Description: a select dropdown showing a tree of hierarchical options</li>
      <li>Purpose: Picks one value from a hierarchy in a dropdown.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tree-select</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>role="combobox" on the trigger button, the focusable element, as the APG select-only combobox has it</li>
      <li>aria-haspopup="tree"</li>
      <li>aria-expanded reflects expanded prop</li>
      <li>aria-label is the accessible name (required)</li>
      <li>data-multiple="true" only when multiple is true; no aria-multiselectable on the combobox</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the trigger</li>
      <li>ArrowDown, or a click on the trigger: Opens the panel on the selected item, or the first</li>
      <li>In the tree: ArrowDown and ArrowUp move between visible items and wrap; ArrowRight opens a branch, then moves to its first child; ArrowLeft closes a branch, then moves to its parent, swapped in right-to-left; Home and End jump; a typed letter jumps</li>
      <li>Enter, Space: Toggle a branch, or choose a leaf</li>
      <li>Escape: Closes the panel and returns to the trigger</li>
    </ul>
    <p>Project a <code>role="tree"</code> into the panel. A single choice closes it; a multiple one (<code>multiple</code>) stays open and toggles <code>aria-selected</code>. From <code>shared/widget-keys.ts</code>, held to the <code>tree-popup</code> contract. An item's value is its <code>data-value</code>, else its own text; the choice reports its value, path and every selected value.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a <code>&lt;label for&gt;</code> (through <code>inputId</code>) or <code>labelledBy</code> names the control; tasks.md P85-T24)</li>
      <li><code>labelledBy</code>: string (optional) -- the id of a visible label that is not a <code>&lt;label&gt;</code> (a heading, a legend), set as <code>aria-labelledby</code> on the inner control; an <code>aria-labelledby</code> passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).</li>
      <li><code>expanded</code>: boolean (default: false)</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>multiple</code>: boolean (default: false)</li>
      <li><code>placeholder</code>: string (optional)</li>
      <li><code>value</code>: string (optional)</li>
      <li><code>onclick</code> / <code>onClick</code>: callback (optional)</li>
      <li><code>children</code>: slot — tree content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
      <li>Wrapping (fixed): ArrowDown and ArrowUp wrap through the visible items.</li>
      <li>Closing (<code>multiple</code>, default false): a single choice closes the panel, a multiple one stays open; Escape and focus leaving the component always close it.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
