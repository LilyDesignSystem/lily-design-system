<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>NestList</h1>\n<p>NestList is one level of a nest navigation, as an ordered list. Holds the rows of one level of a nest navigation.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NestNav label=&quot;Departments&quot;&gt;\n  &lt;NestList&gt;\n    &lt;NestListItem&gt;&lt;a href=&quot;/gift-cards&quot;&gt;Gift cards&lt;/a&gt;&lt;/NestListItem&gt;\n    &lt;NestListItem value=&quot;electronics&quot;&gt;\n      &lt;NestButton&gt;Electronics&lt;/NestButton&gt;\n      &lt;NestList label=&quot;Electronics&quot;&gt;\n        &lt;NestListItem&gt;&lt;NestBackButton&gt;All departments&lt;/NestBackButton&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics&quot;&gt;All electronics&lt;/a&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics/cameras&quot;&gt;Cameras&lt;/a&gt;&lt;/NestListItem&gt;\n      &lt;/NestList&gt;\n    &lt;/NestListItem&gt;\n  &lt;/NestList&gt;\n&lt;/NestNav&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (optional) -- accessible name of this level</li>\n<li><code>children</code>: slot (required) -- the rows</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>None of its own</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>aria-label={label}</code> when given -- names a deeper level</li>\n<li><code>id</code> -- generated for a nested list, so its <code>nest-button</code> can point at it with <code>aria-controls</code></li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Inside <code>nest-nav</code>, once for the top level and once inside each row that opens another</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Outside <code>nest-nav</code>: use <code>section-list</code> or a plain list</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Without script (or before it runs) every level is shown and the buttons do nothing.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;ol&gt;</code>. It ships no CSS and no text: how a level slides in, and which way, is the theme&#39;s work, from <code>data-direction</code> on <code>nest-nav</code>.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling via the <code>.nest-list</code> class.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> with class <code>nest-list</code></li>\n<li>Verify only the open level can be seen and reached</li>\n<li>Verify focus after going deeper and after going back</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders an <code>&lt;ol&gt;</code>; its children are <code>nest-list-item</code>s</li>\n<li>The top-level list is always rendered visible; a list inside a <code>nest-list-item</code> is <code>hidden</code> until that row is open</li>\n<li><code>data-current</code> marks the one level shown</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"nest-list\" aria-label=\"Appointments\"><li class=\"nest-list-item\"><button class=\"nest-back-button\" type=\"button\">All services</button></li><li class=\"nest-list-item\"><a href=\"#clinics\">Clinics</a></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport NestList from \"lily-design-system-svelte-headless/components/NestList/NestList.svelte\";\n\n<NestList>\n  <!-- content -->\n</NestList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import NestNav from \"../NestNav/NestNav.svelte\";\n  import NestButton from \"../NestButton/NestButton.svelte\";\n  import NestBackButton from \"../NestBackButton/NestBackButton.svelte\";\n  import NestList from \"./NestList.svelte\";\n  import NestListItem from \"../NestListItem/NestListItem.svelte\";\n  let path = $state<string[]>([]);\n  const id = $props.id();\n  let revised = $state(false);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={revised}\n  /> Use the updated list ID</label\n>\n<NestNav\n  label=\"Departments\"\n  bind:path\n>\n  <NestList>\n    <NestListItem><a href=\"/gifts\">Gifts</a></NestListItem>\n    <NestListItem value=\"books\">\n      <NestButton>Books</NestButton>\n      <NestList\n        label=\"Books\"\n        id={revised ? `${id}-updated` : `${id}-books`}\n      >\n        <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>\n        <NestListItem><a href=\"/books/fiction\">Fiction</a></NestListItem>\n      </NestList>\n    </NestListItem>\n  </NestList>\n</NestNav>\n<output>{path.join(\" / \") || \"Home\"}</output>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>NestList — Lily Design System</title>
  <meta name="description" content="NestList is one level of a nest navigation, as an ordered list. Holds the rows of one level of a nest navigation." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/nest-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: nest-list</li>
      <li>PascalCase: NestList</li>
      <li>Description: one level of a nest navigation, as an ordered list</li>
      <li>Purpose: Holds the rows of one level of a nest navigation.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .nest-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> when given -- names a deeper level</li>
      <li><code>id</code> -- generated for a nested list, so its <code>nest-button</code> can point at it with <code>aria-controls</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None of its own</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible name of this level</li>
      <li><code>children</code>: slot (required) -- the rows</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
