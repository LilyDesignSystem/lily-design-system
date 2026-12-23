<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>NestBackButton</h1>\n<p>NestBackButton is a button that moves a nest navigation one level back. Returns to the level above.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NestNav label=&quot;Departments&quot;&gt;\n  &lt;NestList&gt;\n    &lt;NestListItem&gt;&lt;a href=&quot;/gift-cards&quot;&gt;Gift cards&lt;/a&gt;&lt;/NestListItem&gt;\n    &lt;NestListItem value=&quot;electronics&quot;&gt;\n      &lt;NestButton&gt;Electronics&lt;/NestButton&gt;\n      &lt;NestList label=&quot;Electronics&quot;&gt;\n        &lt;NestListItem&gt;&lt;NestBackButton&gt;All departments&lt;/NestBackButton&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics&quot;&gt;All electronics&lt;/a&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics/cameras&quot;&gt;Cameras&lt;/a&gt;&lt;/NestListItem&gt;\n      &lt;/NestList&gt;\n    &lt;/NestListItem&gt;\n  &lt;/NestList&gt;\n&lt;/NestNav&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (optional) -- accessible name when the visible words do not say where it goes, such as &quot;Back to all departments&quot;</li>\n<li><code>children</code>: slot (required) -- the visible words, usually the name of the level above</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;button&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Enter / Space: go back (native button)</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>aria-label={label}</code> when given -- keep the visible words inside it (WCAG 2.5.3)</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Once in every level below the top</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>To leave the page: use <code>back-link</code></li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Without script (or before it runs) every level is shown and the buttons do nothing.</li>\n<li>A disabled button (the native <code>disabled</code> attribute) cannot be pressed or focused; a level whose back button is disabled can only be left by setting <code>path</code>.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;button&gt;</code>. It ships no CSS and no text: how a level slides in, and which way, is the theme&#39;s work, from <code>data-direction</code> on <code>nest-nav</code>.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling via the <code>.nest-back-button</code> class.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> with class <code>nest-back-button</code></li>\n<li>Verify only the open level can be seen and reached</li>\n<li>Verify focus after going deeper and after going back</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;button type=&quot;button&quot;&gt;</code>, in a row of its own at the start of a deeper level</li>\n<li>Pressing it closes its level and any below, and returns focus to the button that opened it</li>\n<li><code>hidden</code> in the top-level list, which has nothing above it</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<button class=\"nest-back-button\" type=\"button\" aria-label=\"Back to all services\">All services</button>";
  const svelteSource: string = "// In your Svelte component:\nimport NestBackButton from \"lily-design-system-svelte-headless/components/NestBackButton/NestBackButton.svelte\";\n\n<NestBackButton>\n  <!-- content -->\n</NestBackButton>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import NestNav from \"../NestNav/NestNav.svelte\";\n  import NestButton from \"../NestButton/NestButton.svelte\";\n  import NestBackButton from \"./NestBackButton.svelte\";\n  import NestList from \"../NestList/NestList.svelte\";\n  import NestListItem from \"../NestListItem/NestListItem.svelte\";\n  let path = $state<string[]>([\"books\"]);\n  let locked = $state(true);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={locked}\n  /> Keep this level open</label\n>\n<NestNav\n  label=\"Departments\"\n  bind:path\n>\n  <NestList>\n    <NestListItem><a href=\"/gifts\">Gifts</a></NestListItem>\n    <NestListItem value=\"books\">\n      <NestButton>Books</NestButton>\n      <NestList label=\"Books\">\n        <NestListItem\n          ><NestBackButton\n            onclick={(event) => {\n              if (locked) event.preventDefault();\n            }}>All departments</NestBackButton\n          ></NestListItem\n        >\n        <NestListItem><a href=\"/books/fiction\">Fiction</a></NestListItem>\n      </NestList>\n    </NestListItem>\n  </NestList>\n</NestNav>\n<output>{path.join(\" / \") || \"Home\"}</output>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>NestBackButton — Lily Design System</title>
  <meta name="description" content="NestBackButton is a button that moves a nest navigation one level back. Returns to the level above." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/nest-back-button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: nest-back-button</li>
      <li>PascalCase: NestBackButton</li>
      <li>Description: a button that moves a nest navigation one level back</li>
      <li>Purpose: Returns to the level above.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .nest-back-button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> when given -- keep the visible words inside it (WCAG 2.5.3)</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter / Space: go back (native button)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible name when the visible words do not say where it goes, such as "Back to all departments"</li>
      <li><code>children</code>: slot (required) -- the visible words, usually the name of the level above</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;button&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
