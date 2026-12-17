<script lang="ts">
  const intro: string = "<h1>Segment Group</h1>\n\n<p>SegmentGroup is a headless container for segmented controls that uses the ARIA <code>radiogroup</code> role. It groups a set of mutually exclusive options, such as view mode toggles (grid/list), filter selections, or display density controls.</p>\n\n<p>Use SegmentGroup when you need a set of visually distinct toggle buttons where only one option can be active at a time. Unlike RadioGroup which wraps native radio inputs in a fieldset, SegmentGroup uses a <code>&lt;div&gt;</code> with <code>role=\"radiogroup\"</code> and expects children to be buttons with <code>role=\"radio\"</code> and <code>aria-checked</code> attributes. This makes it suitable for custom segmented control UIs that go beyond standard radio button appearance.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>View mode toggle between Grid and List:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SegmentGroup label=\"View mode\"&gt;\n  &lt;SegmentGroupItem checked={mode === 'grid'} value=\"grid\" onclick={() =&gt; mode = 'grid'}&gt;Grid&lt;/SegmentGroupItem&gt;\n  &lt;SegmentGroupItem checked={mode === 'list'} value=\"list\" onclick={() =&gt; mode = 'list'}&gt;List&lt;/SegmentGroupItem&gt;\n&lt;/SegmentGroup&gt;</code></pre>\n\n<p>Task status filter:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SegmentGroup label=\"Task filter\"&gt;\n  &lt;SegmentGroupItem checked={filter === 'all'} value=\"all\" onclick={() =&gt; filter = 'all'}&gt;All&lt;/SegmentGroupItem&gt;\n  &lt;SegmentGroupItem checked={filter === 'active'} value=\"active\" onclick={() =&gt; filter = 'active'}&gt;Active&lt;/SegmentGroupItem&gt;\n  &lt;SegmentGroupItem checked={filter === 'completed'} value=\"completed\" onclick={() =&gt; filter = 'completed'}&gt;Completed&lt;/SegmentGroupItem&gt;\n&lt;/SegmentGroup&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the segment group, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- segment button elements to render inside the group</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus into the segment group</li>\n<li>Arrow Left / Arrow Right: Consumer should implement arrow key navigation between segments (following the radiogroup pattern)</li>\n<li>Space / Enter: Consumer should implement activation of the focused segment</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"radiogroup\"</code> -- identifies the container as a group of mutually exclusive radio-like options</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the group so screen readers announce its purpose</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use SegmentGroup for mutually exclusive single-select options displayed as connected segments, such as view mode toggles (List/Grid).</li>\n<li>Use SegmentGroup for filter toggles like \"All / Active / Completed\" in a task manager.</li>\n<li>Use SegmentGroup for display density controls such as \"Compact / Normal / Spacious\".</li>\n<li>Use SegmentGroup when you want a custom segmented control appearance beyond standard radio buttons.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use SegmentGroup for multi-select options -- use ToggleGroup instead.</li>\n<li>Do not use SegmentGroup for form choices that require submission with standard form semantics -- use RadioGroup instead.</li>\n<li>Do not use SegmentGroup for navigation between pages -- use TabBar instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The SegmentGroup headless component provides a <code>&lt;div&gt;</code> with <code>role=\"radiogroup\"</code> and <code>aria-label</code> for accessible group naming. It expects children with <code>role=\"radio\"</code> and <code>aria-checked</code> attributes. The consumer provides all visual styling, selection state management, and keyboard navigation between segments.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.segment-group</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>segment-group</code></li>\n<li>Verify role=\"radiogroup\"` -- identifies the container as a group of mutually exclusive radio-like options</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the group so screen readers announce its purpose</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Give the segmented control a clear visual boundary and ensure the active segment has a prominent selected state (e.g., filled background vs. outlined).</li>\n<li><strong>Developers</strong>: Implement arrow key navigation between segments following the WAI-ARIA radio group pattern, and manage roving tabindex so only the selected segment receives focus via Tab.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> element with <code>role=\"radiogroup\"</code> for ARIA semantics</li>\n<li>The <code>aria-label</code> attribute provides an accessible name for the group</li>\n<li>Consumer provides segment button children, each with <code>role=\"radio\"</code> and <code>aria-checked</code></li>\n<li>Consumer is responsible for managing selection state (toggling <code>aria-checked</code> on children)</li>\n<li>Spreads <code>restProps</code> onto the div for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>SegmentGroup is the container for SegmentGroupItem children. Use <code>&lt;SegmentGroup&gt;</code> to wrap <code>&lt;SegmentGroupItem&gt;</code> elements, providing the group-level accessible label while each item carries its own value and checked state.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>segment-group-item</code> — one selectable segment in a segment group</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/</li>\n<li>WAI-ARIA Authoring Practices - Toolbar: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"segment-group\" role=\"radiogroup\" aria-label=\"View\"><button class=\"segment-group-item\" role=\"radio\" aria-checked=\"true\">Grid</button><button class=\"segment-group-item\" role=\"radio\" aria-checked=\"false\">List</button></div>";
  const svelteSource: string = "// In your Svelte component:\nimport SegmentGroup from \"lily-design-system-svelte-headless/components/SegmentGroup/SegmentGroup.svelte\";\n\n<SegmentGroup>\n  <!-- list children -->\n</SegmentGroup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SegmentGroup from \"./SegmentGroup.svelte\";\n  import SegmentGroupItem from \"../SegmentGroupItem/SegmentGroupItem.svelte\";\n  let mode = $state<\"grid\" | \"list\">(\"grid\");\n<\/script>\n\n<SegmentGroup label=\"Display mode\">\n  <SegmentGroupItem\n    checked={mode === \"grid\"}\n    value=\"grid\"\n    onclick={() => (mode = \"grid\")}>Grid</SegmentGroupItem\n  >\n  <SegmentGroupItem\n    checked={mode === \"list\"}\n    value=\"list\"\n    onclick={() => (mode = \"list\")}>List</SegmentGroupItem\n  >\n</SegmentGroup>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Segment Group — Lily Design System</title>
  <meta name="description" content="SegmentGroup is a headless container for segmented controls that uses the ARIA radiogroup role. It groups a set of mutually exclusive options, such as view mode toggles (grid/list), filter selectio..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/segment-group/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: segment-group</li>
      <li>PascalCase: SegmentGroup</li>
      <li>Description: a group of mutually exclusive segment options</li>
      <li>Purpose: Switches between a few related views or modes, one active at a time.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .segment-group</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="radiogroup"</code> -- identifies the container as a group of mutually exclusive radio-like options</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the group so screen readers announce its purpose</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus into the segment group</li>
      <li>Arrow keys: Move to the next or previous segment and check it, wrapping, swapped in right-to-left; each change clicks the segment, which is how the consumer hears of it</li>
      <li>Space / Enter: Check the focused segment</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label for the segment group, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- segment button elements to render inside the group</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button-group/joined-pressed-buttons.html">Button group: joined toggle buttons, beside a segment group</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
