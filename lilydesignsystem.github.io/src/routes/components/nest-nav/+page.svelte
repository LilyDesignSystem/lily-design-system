<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>NestNav</h1>\n<p>NestNav is a navigation area that shows one level of a hierarchy at a time, with a way back. Takes a person through a deep hierarchy of links one level at a time, such as departments in a drawer, with a way back.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-05; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NestNav label=&quot;Departments&quot;&gt;\n  &lt;NestList&gt;\n    &lt;NestListItem&gt;&lt;a href=&quot;/gift-cards&quot;&gt;Gift cards&lt;/a&gt;&lt;/NestListItem&gt;\n    &lt;NestListItem value=&quot;electronics&quot;&gt;\n      &lt;NestButton&gt;Electronics&lt;/NestButton&gt;\n      &lt;NestList label=&quot;Electronics&quot;&gt;\n        &lt;NestListItem&gt;&lt;NestBackButton&gt;All departments&lt;/NestBackButton&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics&quot;&gt;All electronics&lt;/a&gt;&lt;/NestListItem&gt;\n        &lt;NestListItem&gt;&lt;a href=&quot;/electronics/cameras&quot;&gt;Cameras&lt;/a&gt;&lt;/NestListItem&gt;\n      &lt;/NestList&gt;\n    &lt;/NestListItem&gt;\n  &lt;/NestList&gt;\n&lt;/NestNav&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- accessible name of the navigation</li>\n<li><code>path</code>: string[] (default: <code>[]</code>) -- the open rows, top level first; bindable</li>\n<li><code>children</code>: slot (required) -- the top-level <code>nest-list</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab / Shift+Tab: move through the links and buttons of the level shown</li>\n<li>Enter / Space: press a <code>nest-button</code> or <code>nest-back-button</code> (native buttons)</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>aria-label={label}</code> -- names the navigation landmark</li>\n<li>No <code>role=&quot;menu&quot;</code> and no <code>role=&quot;tree&quot;</code>: these are ordinary links and disclosure buttons</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>A hierarchy of two or three levels with many entries each, in a narrow space such as a drawer or a phone screen</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>A few short sections: <code>accordion-nav</code> shows them without hiding the rest</li>\n<li>Actions rather than pages: <code>menu</code></li>\n<li>A tree that is explored with arrow keys, such as files: <code>tree-nav</code></li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Without script (or before it runs) every level is shown and the buttons do nothing.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;nav&gt;</code>. It ships no CSS and no text: how a level slides in, and which way, is the theme&#39;s work, from <code>data-direction</code> on <code>nest-nav</code>.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling via the <code>.nest-nav</code> class.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;nav&gt;</code> with class <code>nest-nav</code></li>\n<li>Verify only the open level can be seen and reached</li>\n<li>Verify focus after going deeper and after going back</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> named by <code>label</code>; the levels are <code>nest-list</code>s, nested inside the <code>nest-list-item</code> that opens them</li>\n<li><code>path</code> holds the <code>value</code> of each open row, from the top level down; it is two-way bindable and starts empty</li>\n<li>Only the deepest open level can be seen and reached: the other rows of each level on the way are <code>hidden</code></li>\n<li>Moves focus only after a press: into the opened level (its back button, or its first focusable element), or back to the button that opened it. A change of <code>path</code> from outside moves no focus</li>\n<li>Sets <code>data-depth</code> (how many levels are open) and, once a button has been pressed, <code>data-direction</code> (<code>forward</code> or <code>back</code>) for the consumer&#39;s animation</li>\n<li>Handles no Escape, history or routing: inside a modal <code>drawer</code>, Escape closes the drawer; sync <code>path</code> with the page&#39;s history if Back should go up a level</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<nav class=\"nest-nav\" aria-label=\"Services\"><ol class=\"nest-list\"><li class=\"nest-list-item\"><a href=\"#urgent-care\">Urgent care</a></li><li class=\"nest-list-item\"><button class=\"nest-button\" type=\"button\" aria-expanded=\"false\">Appointments</button><ol class=\"nest-list\" aria-label=\"Appointments\" hidden><li class=\"nest-list-item\"><button class=\"nest-back-button\" type=\"button\">All services</button></li><li class=\"nest-list-item\"><a href=\"#clinics\">Clinics</a></li></ol></li></ol></nav>";
  const svelteSource: string = "// In your Svelte component:\nimport NestNav from \"lily-design-system-svelte-headless/components/NestNav/NestNav.svelte\";\n\n<NestNav>\n  <!-- content -->\n</NestNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import NestNav from \"./NestNav.svelte\";\n  import NestButton from \"../NestButton/NestButton.svelte\";\n  import NestBackButton from \"../NestBackButton/NestBackButton.svelte\";\n  import NestList from \"../NestList/NestList.svelte\";\n  import NestListItem from \"../NestListItem/NestListItem.svelte\";\n  let path = $state<string[]>([]);\n<\/script>\n\n<NestNav\n  label=\"Departments\"\n  bind:path\n>\n  <NestList>\n    <NestListItem><a href=\"/gifts\">Gifts</a></NestListItem>\n    <NestListItem value=\"books\">\n      <NestButton>Books</NestButton>\n      <NestList label=\"Books\">\n        <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>\n        <NestListItem><a href=\"/books/fiction\">Fiction</a></NestListItem>\n      </NestList>\n    </NestListItem>\n  </NestList>\n</NestNav>\n<output>{path.join(\" / \") || \"Home\"}</output>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>NestNav — Lily Design System</title>
  <meta name="description" content="NestNav is a navigation area that shows one level of a hierarchy at a time, with a way back. Takes a person through a deep hierarchy of links one level at a time, such as departments in a drawer, with a way back." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/nest-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: nest-nav</li>
      <li>PascalCase: NestNav</li>
      <li>Description: a navigation area that shows one level of a hierarchy at a time, with a way back</li>
      <li>Purpose: Takes a person through a deep hierarchy of links one level at a time, such as departments in a drawer, with a way back.</li>
      <li>Status: experimental — added 2026-12-05; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .nest-nav</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- names the navigation landmark</li>
      <li>No <code>role="menu"</code> and no <code>role="tree"</code>: these are ordinary links and disclosure buttons</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab / Shift+Tab: move through the links and buttons of the level shown</li>
      <li>Enter / Space: press a <code>nest-button</code> or <code>nest-back-button</code> (native buttons)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name of the navigation</li>
      <li><code>path</code>: string[] (default: <code>[]</code>) -- the open rows, top level first; bindable</li>
      <li><code>children</code>: slot (required) -- the top-level <code>nest-list</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
