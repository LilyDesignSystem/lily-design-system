<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>SortableList</h1>\n<p>SortableList is an ordered list the person can reorder with move up and move down buttons, without dragging.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;SortableList label=&quot;Your priorities, most important first&quot;&gt;\n  {#each items as item, index (item.id)}\n    &lt;SortableListItem\n      moveUpLabel={`Move ${item.name} up`}\n      moveDownLabel={`Move ${item.name} down`}\n      first={index === 0}\n      last={index === items.length - 1}\n      onMoveUp={() =&gt; move(index, index - 1)}\n      onMoveDown={() =&gt; move(index, index + 1)}\n    &gt;\n      {item.name}\n    &lt;/SortableListItem&gt;\n  {/each}\n&lt;/SortableList&gt;\n&lt;Status&gt;{announcement}&lt;/Status&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- the list&#39;s name, such as &quot;Your priorities, most important first&quot;</li>\n<li><code>children</code>: slot (required) -- the <code>sortable-list-item</code>s, in order</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code></li>\n</ul>\n<h2>Announcing a move</h2>\n<p>Focus stays on the pressed button, so a screen reader does not re-read the item&#39;s new place. Say it in a polite <code>status</code>,\nonce per move, in the consumer&#39;s language (WCAG 4.1.3):</p>\n<pre tabindex=\"0\"><code class=\"language-js\">import { sortableMessages } from &quot;@lilydesignsystem/locale-translations&quot;;\n\n// The move template is &quot;{item} moved to position {position} of {count}.&quot; in English.\nconst { moveAnnouncement } = sortableMessages(pack);\nannouncement = moveAnnouncement?.(item.name, to + 1, items.length) ?? &quot;&quot;;\n</code></pre>\n<ul>\n<li>The <a href=\"https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/label-packs/index.md#sortable-list-announcements\">label packs</a> provide the template as\n<code>sortable.moveAnnouncement</code>. Check the draft wording with a native speaker before use.</li>\n<li>One message per move: never announce each place an item passes on its way to the top.</li>\n<li>Format the numbers with <code>Intl.NumberFormat</code> for the reader&#39;s locale, and keep the word order in the template, since\nlanguages put the item, the position and the count in different places.</li>\n<li>A remove is said the same way (&quot;Question removed.&quot;), and focus moves as in &quot;Controls inside an item&quot; on <code>sortable-list-item</code>.</li>\n<li>Examples: <code>/sortable-priorities</code> and <code>/appointment-questions</code> in the SvelteKit app; their specs read the status after a move.</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: move to each item&#39;s move-up and move-down buttons</li>\n<li>Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A native <code>&lt;ol&gt;</code> named by <code>label</code>, so the position of each item is announced</li>\n<li>Each item&#39;s move buttons are native buttons whose names say which item they move</li>\n<li>At an end, the button that cannot move is <code>aria-disabled=&quot;true&quot;</code>, not <code>disabled</code>, so it keeps focus</li>\n<li>No live region is built in: announce the new position with <code>status</code>, in the consumer&#39;s words</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Asking a person to put a short list in order: priorities, a running order, ranked choices.</li>\n<li><strong>Prominence:</strong> inline, part of a form or a page&#39;s content.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Moving items between groups: use <code>transfer-list</code> or <code>kanban-board</code>.</li>\n<li>A long list: offer a &quot;position&quot; field instead, or sort by a column.</li>\n<li><strong>Misuse:</strong> dragging as the only way to reorder (WCAG 2.5.7).</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders &lt;ol&gt;. It ships no CSS and no text.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.sortable-list</code>, <code>.sortable-list-item</code>, <code>.sortable-list-item-up</code>, <code>.sortable-list-item-down</code>, <code>[aria-disabled=&quot;true&quot;]</code>.</p>\n<h2>Testing</h2>\n<ul>\n<li>The list is an <code>&lt;ol&gt;</code> named by <code>label</code>; each item an <code>&lt;li&gt;</code> with two named buttons</li>\n<li>A move button reports (or, server-rendered, moves) the item and keeps focus; an <code>aria-disabled</code> one does nothing</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>No dragging: a consumer can add pointer dragging on top, as long as the buttons stay. The recipe\n<code>recipes/sortable-list/drag.html</code> shows how, with Pointer Events, and lists the limits (stacking contexts, a long press\non touch, a scrolling ancestor).</li>\n<li>The new position is not announced by the component; pair it with <code>status</code> and say it in the consumer&#39;s language (WCAG 4.1.3).</li>\n<li>Without <code>moveFirstLabel</code> and <code>moveLastLabel</code>, moving an item to the top of a long list takes a press per place; give both for a long list.</li>\n</ul>\n<h3>Disabled controls</h3>\n<p>At an end the move button is <code>aria-disabled=&quot;true&quot;</code> and does nothing; it is never <code>disabled</code>, which would drop focus from the button just used.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>WCAG 2.2, 2.5.7 Dragging Movements: <a href=\"https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements\">https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li><code>sortable-list</code> renders an <code>&lt;ol&gt;</code>; each <code>sortable-list-item</code> renders an <code>&lt;li&gt;</code> with the consumer&#39;s content, then <code>sortable-list-item-up</code> and <code>sortable-list-item-down</code> buttons</li>\n<li>Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer</li>\n<li>In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button</li>\n<li>In Web Components, HTML, Nunjucks and Alpine the list moves the <code>&lt;li&gt;</code> itself, updates the ends and dispatches <code>move</code></li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"sortable-list\" aria-label=\"Your priorities, most important first\"><li class=\"sortable-list-item\">Milk <button type=\"button\" class=\"sortable-list-item-up\" aria-label=\"Move Milk up\" aria-disabled=\"true\">Move Milk up</button> <button type=\"button\" class=\"sortable-list-item-down\" aria-label=\"Move Milk down\">Move Milk down</button></li><li class=\"sortable-list-item\">Eggs <button type=\"button\" class=\"sortable-list-item-up\" aria-label=\"Move Eggs up\">Move Eggs up</button> <button type=\"button\" class=\"sortable-list-item-down\" aria-label=\"Move Eggs down\" aria-disabled=\"true\">Move Eggs down</button></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport SortableList from \"lily-design-system-svelte-headless/components/SortableList/SortableList.svelte\";\n\n<SortableList>\n  <!-- content -->\n</SortableList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SortableList from \"./SortableList.svelte\";\n  import SortableListItem from \"../SortableListItem/SortableListItem.svelte\";\n  let items = $state([\n    { id: 1, name: \"Location\" },\n    { id: 2, name: \"Price\" },\n    { id: 3, name: \"Size\" },\n  ]);\n  let announcement = $state(\"\");\n  function move(from: number, to: number) {\n    if (to < 0 || to >= items.length) return;\n    const [item] = items.splice(from, 1);\n    items.splice(to, 0, item);\n    announcement = `${item.name} moved to position ${to + 1} of ${items.length}.`;\n  }\n<\/script>\n\n<SortableList label=\"Your priorities, most important first\">\n  {#each items as item, index (item.id)}\n    <SortableListItem\n      moveUpLabel={`Move ${item.name} up`}\n      moveDownLabel={`Move ${item.name} down`}\n      first={index === 0}\n      last={index === items.length - 1}\n      onMoveUp={() => move(index, index - 1)}\n      onMoveDown={() => move(index, index + 1)}\n    >\n      {item.name}\n    </SortableListItem>\n  {/each}\n</SortableList>\n<p role=\"status\">{announcement}</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>SortableList — Lily Design System</title>
  <meta name="description" content="SortableList is an ordered list the person can reorder with move up and move down buttons, without dragging." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/sortable-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: sortable-list</li>
      <li>PascalCase: SortableList</li>
      <li>Description: an ordered list the person can reorder with move up and move down buttons, without dragging</li>
      <li>Purpose: Lets a person put a short list in order by moving one item up or down at a time, from the keyboard or a pointer, with no dragging.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .sortable-list</li>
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
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the list's name, such as "Your priorities, most important first"</li>
      <li><code>children</code>: slot (required) -- the <code>sortable-list-item</code>s, in order</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sortable-list/drag.html">Sortable list: drag as well as the buttons</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
