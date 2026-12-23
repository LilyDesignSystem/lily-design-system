<script lang="ts">
  const intro: string = "<h1>Tab Panel</h1>\n\n<p>A tab panel is a content panel associated with a tab in a tab bar. It shows the content for the currently selected tab.</p>\n\n<p>Use it as the content companion to a <code>TabBar</code> and <code>TabBarButton</code>. Each panel is labelled by its corresponding tab and is shown only when its tab is selected.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TabBar&gt;\n  &lt;TabBarButton id=\"tab-overview\" controls=\"panel-overview\" selected&gt;Overview&lt;/TabBarButton&gt;\n  &lt;TabBarButton id=\"tab-details\" controls=\"panel-details\"&gt;Details&lt;/TabBarButton&gt;\n&lt;/TabBar&gt;\n&lt;TabPanel id=\"panel-overview\" labelledBy=\"tab-overview\" selected={tab === 'overview'}&gt;\n  Overview content...\n&lt;/TabPanel&gt;\n&lt;TabPanel id=\"panel-details\" labelledBy=\"tab-details\" selected={tab === 'details'}&gt;\n  Details content...\n&lt;/TabPanel&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label for the panel</li>\n<li><code>labelledBy</code>: string (optional) -- ID of the tab button that controls this panel; when provided, sets <code>aria-labelledby</code> and the panel does not set <code>aria-label</code></li>\n<li><code>selected</code>: boolean (default <code>false</code>) -- whether the panel is the currently selected one</li>\n<li><code>children</code>: slot -- panel content</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Move focus into and out of the panel</li>\n<li>(Provided by the parent <code>TabBar</code>) Arrow keys to navigate between tabs</li>\n<li>Within the panel, the consumer provides any additional keyboard handling</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"tabpanel\"</code> on the container</li>\n<li><code>aria-labelledby={labelledBy}</code> when controlled by a tab; otherwise <code>aria-label={label}</code></li>\n<li><code>hidden</code> reflects <code>!selected</code></li>\n<li><code>tabindex=\"0\"</code> so the panel itself is keyboard-focusable</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as the content companion to a <code>TabBar</code></li>\n<li>Use to switch among related views without navigating to a new page</li>\n<li>Use when only one view is shown at a time</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use without a corresponding tab in a <code>TabBar</code></li>\n<li>Do not show multiple selected panels at once</li>\n<li>Do not use for primary navigation between pages — use <code>NavigationMenu</code></li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Tab panels pair with tabs:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TabBar label=\"Sections\"&gt;\n  &lt;TabBarButton id=\"t1\" controls=\"p1\" selected&gt;One&lt;/TabBarButton&gt;\n  &lt;TabBarButton id=\"t2\" controls=\"p2\"&gt;Two&lt;/TabBarButton&gt;\n&lt;/TabBar&gt;\n&lt;TabPanel id=\"p1\" labelledBy=\"t1\" selected&gt;...&lt;/TabPanel&gt;\n&lt;TabPanel id=\"p2\" labelledBy=\"t2\"&gt;...&lt;/TabPanel&gt;</code></pre>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;div role=\"tabpanel\"&gt;</code> linked to its tab via <code>aria-labelledby</code>. Selection state is controlled by the consumer via the <code>selected</code> prop; animation, lazy loading, and styling are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>tab-panel</code> class. Use the <code>hidden</code> attribute selector or <code>[aria-selected]</code> on the parent tab to style transitions. Provide a clear focus indicator on the panel since it is keyboard-focusable.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> with <code>role=\"tabpanel\"</code> and class <code>tab-panel</code></li>\n<li>Verify <code>tabindex=\"0\"</code> is present</li>\n<li>Verify <code>aria-labelledby</code> is set and <code>aria-label</code> is absent when <code>labelledBy</code> is provided</li>\n<li>Verify <code>aria-label</code> is set and <code>aria-labelledby</code> is absent when <code>labelledBy</code> is not provided</li>\n<li>Verify <code>hidden</code> is set when <code>selected</code> is <code>false</code></li>\n<li>Verify <code>hidden</code> is absent when <code>selected</code> is <code>true</code></li>\n<li>Verify children are rendered inside the panel</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep tab labels short; communicate the selection clearly with both color and a non-color indicator (underline, weight).</li>\n<li><strong>Developers</strong>: Use stable ids on tabs and panels so <code>aria-labelledby</code> and <code>aria-controls</code> survive re-renders.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a <code>&lt;div&gt;</code> with <code>role=\"tabpanel\"</code> and class <code>tab-panel</code></li>\n<li>When <code>labelledBy</code> is provided, the panel uses <code>aria-labelledby={labelledBy}</code> and omits <code>aria-label</code></li>\n<li>When <code>labelledBy</code> is not provided, the panel uses <code>aria-label={label}</code> instead</li>\n<li>The panel is hidden via the <code>hidden</code> attribute when <code>selected</code> is <code>false</code></li>\n<li>The panel uses <code>tabindex=\"0\"</code> so keyboard users can scroll the panel content</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tab-bar</code> — a group of tabs for switching between content panels</li>\n<li><code>tab-bar-button</code> — one tab button in a tab group</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/</li>\n<li>Adobe Spectrum Tabs: https://spectrum.adobe.com/page/tabs/</li>\n<li>WCAG 1.3.1 Info and Relationships: https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tab-panel\" aria-label=\"a content panel associated with a tab in a tab bar\">TabPanel</div>";
  const svelteSource: string = "// In your Svelte component:\nimport TabPanel from \"lily-design-system-svelte-headless/components/TabPanel/TabPanel.svelte\";\n\n<TabPanel>\n  <!-- content -->\n</TabPanel>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TabPanel from \"./TabPanel.svelte\";\n  import TabBar from \"../TabBar/TabBar.svelte\";\n  import TabBarButton from \"../TabBarButton/TabBarButton.svelte\";\n  const id = $props.id();\n  let details = $state(true);\n<\/script>\n\n<TabBar label=\"Product\">\n  <TabBarButton\n    id={id + \"-tab\"}\n    controls={id + \"-panel\"}\n    selected={details}\n    onclick={() => (details = true)}>Details</TabBarButton\n  >\n  <TabBarButton\n    id={id + \"-reviews\"}\n    controls={id + \"-ratings\"}\n    selected={!details}\n    onclick={() => (details = false)}>Reviews</TabBarButton\n  ></TabBar\n>\n<TabPanel\n  id={id + \"-panel\"}\n  label=\"Details\"\n  labelledBy={id + \"-tab\"}\n  selected={details}>Product information</TabPanel\n>\n<TabPanel\n  id={id + \"-ratings\"}\n  label=\"Reviews\"\n  labelledBy={id + \"-reviews\"}\n  selected={!details}>Customer reviews</TabPanel\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tab Panel — Lily Design System</title>
  <meta name="description" content="A tab panel is a content panel associated with a tab in a tab bar. It shows the content for the currently selected tab." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tab-panel/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tab-panel</li>
      <li>PascalCase: TabPanel</li>
      <li>Description: a content panel associated with a tab in a tab bar</li>
      <li>Purpose: Holds the content shown for the selected tab.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt; with role="tabpanel"</li>
      <li>CSS class: .tab-panel</li>
      <li>Interactive: focusable container (tabindex="0")</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="tabpanel"</code> on the container</li>
      <li><code>aria-labelledby</code> when controlled by a tab id, otherwise <code>aria-label</code></li>
      <li><code>tabindex="0"</code> so the panel is keyboard-focusable</li>
      <li><code>hidden</code> reflects <code>!selected</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Move focus into and out of the panel</li>
      <li>Parent TabBar provides arrow-key navigation between tabs</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED) -- aria-label</li>
      <li><code>labelledBy</code>: string (optional) -- if present, used as aria-labelledby; aria-label is omitted</li>
      <li><code>selected</code>: boolean (default false)</li>
      <li><code>children</code>: slot -- panel content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
