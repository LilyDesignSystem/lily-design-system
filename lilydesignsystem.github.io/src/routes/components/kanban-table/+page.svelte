<script lang="ts">
  const intro: string = "<h1>Kanban Table</h1>\n\n<p>A Kanban board is a component that organizes work items into columns representing different stages of a workflow, such as \"To Do,\" \"In Progress,\" and \"Done.\" Commonly used in project management tools, agile development platforms, and task tracking applications, the Kanban board provides a visual overview of work status and flow, helping teams identify bottlenecks and prioritize tasks.</p>\n\n<p>This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> and an accessible label, defining a semantic boundary for the board. The consumer provides the column structure, card content, and any drag-and-drop or keyboard-based item movement as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Sprint board with three workflow stages:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;KanbanTable label=\"Sprint 5 board\"&gt;\n    &lt;KanbanTableHead&gt;\n        &lt;KanbanTableRow&gt;\n            &lt;KanbanTableTD&gt;To Do&lt;/KanbanTableTD&gt;\n            &lt;KanbanTableTD&gt;In Progress&lt;/KanbanTableTD&gt;\n            &lt;KanbanTableTD&gt;Done&lt;/KanbanTableTD&gt;\n        &lt;/KanbanTableRow&gt;\n    &lt;/KanbanTableHead&gt;\n    &lt;KanbanTableBody&gt;\n        &lt;KanbanTableRow&gt;\n            &lt;KanbanTableTD label=\"Fix login bug\"&gt;Fix login bug&lt;/KanbanTableTD&gt;\n            &lt;KanbanTableTD label=\"Add dashboard\"&gt;Add dashboard&lt;/KanbanTableTD&gt;\n            &lt;KanbanTableTD label=\"Setup CI/CD\"&gt;Setup CI/CD&lt;/KanbanTableTD&gt;\n        &lt;/KanbanTableRow&gt;\n    &lt;/KanbanTableBody&gt;\n&lt;/KanbanTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the board, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the board content including columns and cards</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement keyboard interactions for moving items between columns and navigating within the board as appropriate.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"region\"</code> -- defines the Kanban board as a named landmark section</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the board region</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for organising items by status in a board layout, such as project tasks (To Do, In Progress, Done).</li>\n<li>Use when teams need a visual overview of work status, flow, and bottlenecks.</li>\n<li>Use in project management tools, agile sprint boards, and task tracking applications.</li>\n<li>Use when items need to move between workflow stages.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for general tabular data -- use Table or DataTable instead.</li>\n<li>Do not use for timeline scheduling -- use GanttTable instead.</li>\n<li>Do not use for simple task lists without workflow stages -- use TaskList or CheckList instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> and <code>aria-label</code> for defining a named landmark for the Kanban board. The consumer provides all visual styling including column layout, card design, drag-and-drop interactions, and status color coding.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.kanban-table</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;table&gt;</code> element with class <code>kanban-table</code></li>\n<li>Verify role=\"region\"` -- defines the Kanban board as a named landmark section</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the board region</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use distinct column backgrounds or headers to clearly separate workflow stages. Design cards with consistent layout showing title, assignee, and priority.</li>\n<li><strong>Developers</strong>: Implement keyboard-based item movement between columns for accessibility. The consumer is responsible for drag-and-drop and column management.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"region\"</code> to define a named landmark for the Kanban board</li>\n<li>Consumer provides column containers and item cards as children</li>\n<li>The region role with a label allows screen reader users to navigate directly to the board</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the container</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>KanbanTable uses the Table composition pattern: KanbanTable contains KanbanTableHead, KanbanTableBody, and optionally KanbanTableFoot. Each section contains KanbanTableRow elements, which contain KanbanTableTD cells representing items in each workflow column. Use KanbanTableTD for column-level styling.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>kanban-table-body</code> — a kanban board table interactive grid tbody for organizing items by status &lt;tbody&gt;</li>\n<li><code>kanban-table-foot</code> — a kanban board table interactive grid tfoot for organizing items by status &lt;tfoot&gt;</li>\n<li><code>kanban-table-head</code> — a kanban board table interactive grid thead for organizing items by status &lt;thead&gt;</li>\n<li><code>kanban-table-row</code> — a kanban board table interactive grid row for organizing items by status &lt;tr&gt;</li>\n<li><code>kanban-table-td</code> — kanban board table interactive grid data cell for organizing items by status &lt;td&gt;</li>\n<li><code>kanban-table-th</code> — a kanban board table interactive grid header cell for organizing items by status &lt;th&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"horizontal-scroller\" role=\"region\" aria-label=\"Kanban board, scrolls sideways\" tabindex=\"0\"><table class=\"kanban-table\" aria-label=\"Kanban board\"><thead class=\"kanban-table-head\"><tr class=\"kanban-table-row\"><th class=\"kanban-table-th\">To Do</th><th class=\"kanban-table-th\">In Progress</th><th class=\"kanban-table-th\">Done</th></tr></thead><tbody class=\"kanban-table-body\"><tr class=\"kanban-table-row\"><td class=\"kanban-table-td\">Task 1</td><td class=\"kanban-table-td\">Task 2</td><td class=\"kanban-table-td\">Task 3</td></tr></tbody></table></div>";
  const svelteSource: string = "// In your Svelte component:\nimport KanbanTable from \"lily-design-system-svelte-headless/components/KanbanTable/KanbanTable.svelte\";\n\n<KanbanTable label=\"Table\">\n  <!-- thead, tbody, tfoot -->\n</KanbanTable>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import KanbanTable from \"./KanbanTable.svelte\";\n  import KanbanTableHead from \"../KanbanTableHead/KanbanTableHead.svelte\";\n  import KanbanTableBody from \"../KanbanTableBody/KanbanTableBody.svelte\";\n  import KanbanTableRow from \"../KanbanTableRow/KanbanTableRow.svelte\";\n  import KanbanTableTD from \"../KanbanTableTD/KanbanTableTD.svelte\";\n  import KanbanTableTD from \"../KanbanTableTD/KanbanTableTD.svelte\";\n<\/script>\n\n<KanbanTable\n  label=\"Sprint 5 board\"\n  caption=\"Sprint 5\"\n>\n  <colgroup>\n    <KanbanTableTD span={1} />\n    <KanbanTableTD span={1} />\n    <KanbanTableTD span={1} />\n  </colgroup>\n  <KanbanTableHead>\n    <KanbanTableRow>\n      <th scope=\"col\">To Do</th>\n      <th scope=\"col\">In Progress</th>\n      <th scope=\"col\">Done</th>\n    </KanbanTableRow>\n  </KanbanTableHead>\n  <KanbanTableBody>\n    <KanbanTableRow>\n      <KanbanTableTD label=\"Task A\">Task A</KanbanTableTD>\n      <KanbanTableTD label=\"Task B\">Task B</KanbanTableTD>\n      <KanbanTableTD label=\"Task C\">Task C</KanbanTableTD>\n    </KanbanTableRow>\n  </KanbanTableBody>\n</KanbanTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Kanban Table — Lily Design System</title>
  <meta name="description" content="A Kanban board is a component that organizes work items into columns representing different stages of a workflow, such as &quot;To Do,&quot; &quot;In Progress,&quot; and &quot;Done.&quot; Commonly used in project management too..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/kanban-table/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: kanban-table</li>
      <li>PascalCase: KanbanTable</li>
      <li>Description: a kanban board table interactive grid for organizing items by status &lt;table&gt;</li>
      <li>Purpose: Moves work through stages by columns of cards, to see what is waiting, active and done.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;table&gt;</li>
      <li>CSS class: .kanban-table</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="grid"</code> -- the board is a grid of cells</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the board</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: moves to the board, on its one tab stop, and out of it</li>
      <li>ArrowRight / ArrowLeft: next or previous column, swapped in right-to-left; stops at the edge</li>
      <li>ArrowDown / ArrowUp: next or previous row; stops at the edge</li>
      <li>Home / End: first or last cell in the row</li>
      <li>Ctrl+Home / Ctrl+End (Cmd on macOS): first or last cell on the board</li>
      <li>PageDown / PageUp: ten rows, stopping at the edge</li>
      <li>Enter or F2: go to the first control in the cell, which keeps its own keys</li>
      <li>Escape: from a control, back to its cell</li>
      <li>Moving a card between columns is the consumer's: <code>kanban-board</code> uses Alt+Arrow</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing the board, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the board content including columns and cards</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
