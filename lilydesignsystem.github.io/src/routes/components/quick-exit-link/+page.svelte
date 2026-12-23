<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>QuickExitLink</h1>\n<p>QuickExitLink is a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;QuickExitLink\n  href=&quot;https://www.example.org/weather&quot;\n  onExit={clearDraft}\n&gt;\n  Exit this page\n&lt;/QuickExitLink&gt;\n&lt;p&gt;To leave quickly, press Shift three times.&lt;/p&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>href</code>: string (required) -- the safe page to leave for, such as a weather or search site. No default: the safe page is the service&#39;s choice, by country and audience</li>\n<li><code>label</code>: string (optional) -- <code>aria-label</code> when the visible text alone is not enough</li>\n<li><code>shortcut</code>: boolean (default: true) -- leave when Shift is pressed on its own three times in a row, within 5 seconds of each press</li>\n<li><code>onExit</code>: callback (optional) -- called just before leaving, to clear what the page holds (a form draft, a chat). Web Components and HTML: also an <code>exit</code> event. Angular: the <code>exit</code> output. Blazor: <code>OnExit</code></li>\n<li><code>children</code>: slot (required) -- the visible text, such as &quot;Exit this page&quot;</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;a&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: move to the link, which is best first on the page after the skip link</li>\n<li>Enter: leave</li>\n<li>Shift, Shift, Shift (on its own, within 5 seconds of each press), anywhere on the page: leave. Any other key starts the count again, so typing capitals never leaves</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A native link, named by its text (or <code>label</code>)</li>\n<li><code>rel=&quot;nofollow noreferrer&quot;</code>, so the safe site is not told which page the person came from</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>A service a person may need to hide from someone who can see their screen: domestic abuse, sexual or mental health, a refuge. Put it on every page of the service, in the same place, first after the skip link.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>An ordinary way out of a task, such as &quot;Cancel&quot; or &quot;Sign out&quot;: use a <code>button</code> or a link.</li>\n<li>A page with nothing sensitive on it: an unexplained exit worries people.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;a&gt;</code>. It ships no CSS and no text, and no safe page: the service chooses one its users would plausibly be on.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling via the <code>.quick-exit-link</code> class. A quick exit is usually fixed to a corner of the viewport and stays in view as the page scrolls; set <code>--lily-fixed-bar-block-start</code> if it covers the top of the page.</p>\n<h2>Testing</h2>\n<ul>\n<li>One link, named by its text, with <code>rel=&quot;nofollow noreferrer&quot;</code></li>\n<li>Activating it calls <code>onExit</code> and replaces the history entry with <code>href</code></li>\n<li>Shift three times leaves; another key in between, or <code>shortcut</code> off, does not</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Leaving replaces only the current history entry. Earlier pages of the service stay in the browser&#39;s history, and the browser may keep the pages it has cached. Tell people how to delete their history, and how to browse privately, on the service&#39;s own pages.</li>\n<li>The shortcut is not announced as it is pressed; say on the page that pressing Shift three times leaves.</li>\n<li>Without JavaScript the link still leaves, but as an ordinary link: Back returns to the page.</li>\n</ul>\n<h3>Disabled links and link look-alikes</h3>\n<p>A quick exit is never disabled, and is never rendered without its <code>href</code>. A link has no disabled state: the <code>disabled</code> attribute has no effect. If an unavailable link must stay visible, set <code>aria-disabled=&quot;true&quot;</code>, omit <code>href</code>, and use <code>tabindex=&quot;-1&quot;</code> so it is not a misleading tab stop.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>GOV.UK Design System, &quot;Exit this page&quot;: <a href=\"https://design-system.service.gov.uk/components/exit-this-page/\">https://design-system.service.gov.uk/components/exit-this-page/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders one native <code>&lt;a href&gt;</code>, so it still leaves without JavaScript</li>\n<li>Activating it calls <code>onExit</code>, then replaces the current history entry with <code>href</code> (<code>location.replace</code>), so Back does not return to the page</li>\n<li>With <code>shortcut</code> (the default), pressing Shift on its own three times in a row, within 5 seconds of each press, does the same from anywhere on the page</li>\n<li>The logic is <code>shared/quick-exit.ts</code>, copied into every catalog</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<a class=\"quick-exit-link\" href=\"https://www.example.org/\" rel=\"nofollow noreferrer\">Exit this page</a>";
  const svelteSource: string = "// In your Svelte component:\nimport QuickExitLink from \"lily-design-system-svelte-headless/components/QuickExitLink/QuickExitLink.svelte\";\n\n<QuickExitLink>\n  <!-- content -->\n</QuickExitLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import QuickExitLink from \"./QuickExitLink.svelte\";\n  let draft = $state(\"\");\n  function clearDraft() {\n    draft = \"\";\n  }\n<\/script>\n\n<QuickExitLink\n  href=\"https://www.example.org/weather\"\n  onExit={clearDraft}\n>\n  Exit this page\n</QuickExitLink>\n<p>To leave quickly, press Shift three times.</p>\n\n<label>Draft<textarea bind:value={draft}></textarea></label>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>QuickExitLink — Lily Design System</title>
  <meta name="description" content="QuickExitLink is a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/quick-exit-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: quick-exit-link</li>
      <li>PascalCase: QuickExitLink</li>
      <li>Description: a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times</li>
      <li>Purpose: Lets a person who may be at risk, from someone who can see their screen, leave a sensitive page at once (domestic abuse, sexual health, mental health), replacing the page in the browser's history so Back does not return to it.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .quick-exit-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>A native link, named by its text (or <code>label</code>)</li>
      <li><code>rel="nofollow noreferrer"</code>, so the safe site is not told which page the person came from</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: move to the link, which is best first on the page after the skip link</li>
      <li>Enter: leave</li>
      <li>Shift, Shift, Shift (on its own, within 5 seconds of each press), anywhere on the page: leave. Any other key starts the count again, so typing capitals never leaves</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (required) -- the safe page to leave for, such as a weather or search site. No default: the safe page is the service's choice, by country and audience</li>
      <li><code>label</code>: string (optional) -- <code>aria-label</code> when the visible text alone is not enough</li>
      <li><code>shortcut</code>: boolean (default: true) -- leave when Shift is pressed on its own three times in a row, within 5 seconds of each press</li>
      <li><code>onExit</code>: callback (optional) -- called just before leaving, to clear what the page holds (a form draft, a chat). Web Components and HTML: also an <code>exit</code> event. Angular: the <code>exit</code> output. Blazor: <code>OnExit</code></li>
      <li><code>children</code>: slot (required) -- the visible text, such as "Exit this page"</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;a&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
