<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>DrillListItem</h1>\n<p>DrillListItem is one row of a drill list, holding a link, or a drill button and the list it opens. Holds one row of a level: a link, a back button, or a button with the list it opens.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DrillNav label=&quot;Departments&quot;&gt;\n  &lt;DrillList&gt;\n    &lt;DrillListItem&gt;&lt;a href=&quot;/gift-cards&quot;&gt;Gift cards&lt;/a&gt;&lt;/DrillListItem&gt;\n    &lt;DrillListItem value=&quot;electronics&quot;&gt;\n      &lt;DrillButton&gt;Electronics&lt;/DrillButton&gt;\n      &lt;DrillList label=&quot;Electronics&quot;&gt;\n        &lt;DrillListItem&gt;&lt;DrillBackButton&gt;All departments&lt;/DrillBackButton&gt;&lt;/DrillListItem&gt;\n        &lt;DrillListItem&gt;&lt;a href=&quot;/electronics&quot;&gt;All electronics&lt;/a&gt;&lt;/DrillListItem&gt;\n        &lt;DrillListItem&gt;&lt;a href=&quot;/electronics/cameras&quot;&gt;Cameras&lt;/a&gt;&lt;/DrillListItem&gt;\n      &lt;/DrillList&gt;\n    &lt;/DrillListItem&gt;\n  &lt;/DrillList&gt;\n&lt;/DrillNav&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>value</code>: string (optional) -- the row&#39;s name in <code>path</code></li>\n<li><code>children</code>: slot (required) -- a link, a <code>drill-back-button</code>, or a <code>drill-button</code> followed by a <code>drill-list</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;li&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>None of its own</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>None of its own</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Every row of a <code>drill-list</code></li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Outside a <code>drill-list</code></li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Without script (or before it runs) every level is shown and the buttons do nothing.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;li&gt;</code>. It ships no CSS and no text: how a level slides in, and which way, is the theme&#39;s work, from <code>data-direction</code> on <code>drill-nav</code>.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling via the <code>.drill-list-item</code> class.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;li&gt;</code> with class <code>drill-list-item</code></li>\n<li>Verify only the open level can be seen and reached</li>\n<li>Verify focus after going deeper and after going back</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders an <code>&lt;li&gt;</code></li>\n<li><code>value</code> names the row in <code>drill-nav</code>&#39;s <code>path</code>; without one an id is generated, which is enough unless the consumer reads or sets <code>path</code></li>\n<li><code>data-open</code> while its list is on the open path; <code>hidden</code> while another row of the same list is open</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"drill-list\" aria-label=\"Services\"><li class=\"drill-list-item\"><a href=\"#urgent-care\">Urgent care</a></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport DrillListItem from \"lily-design-system-svelte-headless/components/DrillListItem/DrillListItem.svelte\";\n\n<DrillListItem>\n  <!-- content -->\n</DrillListItem>\n";
  const usageCode: string = "<DrillNav label=\"Departments\">\n  <DrillList>\n    <DrillListItem><a href=\"/gift-cards\">Gift cards</a></DrillListItem>\n    <DrillListItem value=\"electronics\">\n      <DrillButton>Electronics</DrillButton>\n      <DrillList label=\"Electronics\">\n        <DrillListItem><DrillBackButton>All departments</DrillBackButton></DrillListItem>\n        <DrillListItem><a href=\"/electronics\">All electronics</a></DrillListItem>\n        <DrillListItem><a href=\"/electronics/cameras\">Cameras</a></DrillListItem>\n      </DrillList>\n    </DrillListItem>\n  </DrillList>\n</DrillNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DrillListItem — Lily Design System</title>
  <meta name="description" content="DrillListItem is one row of a drill list, holding a link, or a drill button and the list it opens. Holds one row of a level: a link, a back button, or a button with the list it opens." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/drill-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: drill-list-item</li>
      <li>PascalCase: DrillListItem</li>
      <li>Description: one row of a drill list, holding a link, or a drill button and the list it opens</li>
      <li>Purpose: Holds one row of a level: a link, a back button, or a button with the list it opens.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .drill-list-item</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>None of its own</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None of its own</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: string (optional) -- the row's name in <code>path</code></li>
      <li><code>children</code>: slot (required) -- a link, a <code>drill-back-button</code>, or a <code>drill-button</code> followed by a <code>drill-list</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;li&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
