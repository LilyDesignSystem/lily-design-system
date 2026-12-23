<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>SortableListItem</h1>\n<p>SortableListItem is one item in a sortable list, with move up and move down buttons.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;SortableList label=&quot;Your priorities, most important first&quot;&gt;\n  {#each items as item, index (item.id)}\n    &lt;SortableListItem\n      moveUpLabel={`Move ${item.name} up`}\n      moveDownLabel={`Move ${item.name} down`}\n      first={index === 0}\n      last={index === items.length - 1}\n      onMoveUp={() =&gt; move(index, index - 1)}\n      onMoveDown={() =&gt; move(index, index + 1)}\n    &gt;\n      {item.name}\n    &lt;/SortableListItem&gt;\n  {/each}\n&lt;/SortableList&gt;\n&lt;Status&gt;{announcement}&lt;/Status&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>moveUpLabel</code>: string (required) -- the move-up button&#39;s name, naming the item, such as &quot;Move Milk up&quot;</li>\n<li><code>moveDownLabel</code>: string (required) -- the move-down button&#39;s name, such as &quot;Move Milk down&quot;</li>\n<li><code>moveFirstLabel</code>: string (optional) -- the move-to-the-top button&#39;s name, such as &quot;Move Milk to the top&quot;; without it there is no such button (<code>sortable-list-item-first</code>, before move up)</li>\n<li><code>moveLastLabel</code>: string (optional) -- the move-to-the-bottom button&#39;s name; without it there is no such button (<code>sortable-list-item-last</code>, after move down)</li>\n<li><code>first</code>: boolean (default: false) -- the item is first, so its move-up button is <code>aria-disabled</code></li>\n<li><code>last</code>: boolean (default: false) -- the item is last, so its move-down button is <code>aria-disabled</code></li>\n<li><code>onMoveUp</code>, <code>onMoveDown</code>: callbacks (optional) -- move the item in the consumer&#39;s own list. Angular: <code>moveUp</code> and <code>moveDown</code> outputs. Blazor: <code>OnMoveUp</code> and <code>OnMoveDown</code>. Web Components, HTML, Nunjucks and Alpine: the list moves the item itself and dispatches <code>move</code> (detail: <code>{from, to}</code>)</li>\n<li><code>children</code>: slot (required) -- the item&#39;s content</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;li&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: move to each item&#39;s move-up and move-down buttons</li>\n<li>Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A native <code>&lt;ol&gt;</code> named by <code>label</code>, so the position of each item is announced</li>\n<li>Each item&#39;s move buttons are native buttons whose names say which item they move</li>\n<li>At an end, the button that cannot move is <code>aria-disabled=&quot;true&quot;</code>, not <code>disabled</code>, so it keeps focus</li>\n<li>No live region is built in: announce the new position with <code>status</code>, in the consumer&#39;s words</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Asking a person to put a short list in order: priorities, a running order, ranked choices.</li>\n<li><strong>Prominence:</strong> inline, part of a form or a page&#39;s content.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Moving items between groups: use <code>transfer-list</code> or <code>kanban-board</code>.</li>\n<li>A long list: offer a &quot;position&quot; field instead, or sort by a column.</li>\n<li><strong>Misuse:</strong> dragging as the only way to reorder (WCAG 2.5.7).</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders &lt;li&gt;. It ships no CSS and no text.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.sortable-list</code>, <code>.sortable-list-item</code>, <code>.sortable-list-item-up</code>, <code>.sortable-list-item-down</code>, <code>[aria-disabled=&quot;true&quot;]</code>.</p>\n<h2>Testing</h2>\n<ul>\n<li>The list is an <code>&lt;ol&gt;</code> named by <code>label</code>; each item an <code>&lt;li&gt;</code> with two named buttons</li>\n<li>A move button reports (or, server-rendered, moves) the item and keeps focus; an <code>aria-disabled</code> one does nothing</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>No dragging: a consumer can add pointer dragging on top, as long as the buttons stay.</li>\n<li>The new position is not announced by the component; pair it with <code>status</code> and say it in the consumer&#39;s language (WCAG 4.1.3).</li>\n<li>Without <code>moveFirstLabel</code> and <code>moveLastLabel</code>, moving an item to the top of a long list takes a press per place; give both for a long list.</li>\n</ul>\n<h3>Disabled controls</h3>\n<p>At an end the move button is <code>aria-disabled=&quot;true&quot;</code> and does nothing; it is never <code>disabled</code>, which would drop focus from the button just used.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>WCAG 2.2, 2.5.7 Dragging Movements: <a href=\"https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements\">https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li><code>sortable-list</code> renders an <code>&lt;ol&gt;</code>; each <code>sortable-list-item</code> renders an <code>&lt;li&gt;</code> with the consumer&#39;s content, then <code>sortable-list-item-up</code> and <code>sortable-list-item-down</code> buttons</li>\n<li>Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer</li>\n<li>In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button</li>\n<li>In Web Components, HTML, Nunjucks and Alpine the list moves the <code>&lt;li&gt;</code> itself, updates the ends and dispatches <code>move</code></li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"sortable-list\" aria-label=\"Your priorities\"><li class=\"sortable-list-item\">Milk <button type=\"button\" class=\"sortable-list-item-up\" aria-label=\"Move Milk up\" aria-disabled=\"true\">Move Milk up</button> <button type=\"button\" class=\"sortable-list-item-down\" aria-label=\"Move Milk down\" aria-disabled=\"true\">Move Milk down</button></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport SortableListItem from \"lily-design-system-svelte-headless/components/SortableListItem/SortableListItem.svelte\";\n\n<SortableListItem>\n  <!-- content -->\n</SortableListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SortableListItem from \"./SortableListItem.svelte\";\n  import SortableList from \"../SortableList/SortableList.svelte\";\n\n  let items = $state([\n    { id: 1, name: \"Location\" },\n    { id: 2, name: \"Price\" },\n    { id: 3, name: \"Size\" },\n  ]);\n  let announcement = $state(\"\");\n  function move(from: number, to: number) {\n    if (to < 0 || to >= items.length) return;\n    const [item] = items.splice(from, 1);\n    items.splice(to, 0, item);\n    announcement = `${item.name} moved to position ${to + 1} of ${items.length}.`;\n  }\n<\/script>\n\n<SortableList label=\"Your priorities, most important first\">\n  {#each items as item, index (item.id)}\n    <SortableListItem\n      moveUpLabel={`Move ${item.name} up`}\n      moveDownLabel={`Move ${item.name} down`}\n      first={index === 0}\n      last={index === items.length - 1}\n      onMoveUp={() => move(index, index - 1)}\n      onMoveDown={() => move(index, index + 1)}\n    >\n      {item.name}\n    </SortableListItem>\n  {/each}\n</SortableList>\n<p role=\"status\">{announcement}</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>SortableListItem — Lily Design System</title>
  <meta name="description" content="SortableListItem is one item in a sortable list, with move up and move down buttons." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/sortable-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: sortable-list-item</li>
      <li>PascalCase: SortableListItem</li>
      <li>Description: one item in a sortable list, with move up and move down buttons</li>
      <li>Purpose: One item of a sortable list, with the two buttons that move it.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .sortable-list-item</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>A native <code>&lt;ol&gt;</code> named by <code>label</code>, so the position of each item is announced</li>
      <li>Each item's move buttons are native buttons whose names say which item they move</li>
      <li>At an end, the button that cannot move is <code>aria-disabled="true"</code>, not <code>disabled</code>, so it keeps focus</li>
      <li>No live region is built in: announce the new position with <code>status</code>, in the consumer's words</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: move to each item's move-up and move-down buttons</li>
      <li>Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it</li>
      <li>Enter or Space on move to the top or move to the bottom (when given): move the item to that end; focus stays on the button</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>moveUpLabel</code>: string (required) -- the move-up button's name, naming the item, such as "Move Milk up"</li>
      <li><code>moveDownLabel</code>: string (required) -- the move-down button's name, such as "Move Milk down"</li>
      <li><code>moveFirstLabel</code>: string (optional) -- the move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button. The button (<code>sortable-list-item-first</code>) comes before move up. Web Components: <code>move-first-label</code>. Blazor: <code>MoveFirstLabel</code></li>
      <li><code>moveLastLabel</code>: string (optional) -- the move-to-the-bottom button's name; without it there is no such button. The button (<code>sortable-list-item-last</code>) comes after move down. Web Components: <code>move-last-label</code>. Blazor: <code>MoveLastLabel</code></li>
      <li><code>first</code>: boolean (default: false) -- the item is first, so its move-up (and move-to-the-top) button is <code>aria-disabled</code></li>
      <li><code>last</code>: boolean (default: false) -- the item is last, so its move-down (and move-to-the-bottom) button is <code>aria-disabled</code></li>
      <li><code>onMoveUp</code>, <code>onMoveDown</code>, <code>onMoveFirst</code>, <code>onMoveLast</code>: callbacks (optional) -- move the item in the consumer's own list. Angular: <code>moveUp</code>, <code>moveDown</code>, <code>moveFirst</code> and <code>moveLast</code> outputs. Vue: the same four events. Blazor: <code>OnMoveUp</code>, <code>OnMoveDown</code>, <code>OnMoveFirst</code> and <code>OnMoveLast</code>. Web Components, HTML, Nunjucks and Alpine: the list moves the item itself and dispatches <code>move</code> (detail: <code>&#123;from, to&#125;</code>)</li>
      <li><code>children</code>: slot (required) -- the item's content</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;li&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sortable-list/drag.html">Sortable list: drag as well as the buttons</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
