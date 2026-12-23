<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>StatusTag</h1>\n<p>A small inline label that names the current state of an item — &quot;Completed&quot;, &quot;In review&quot;, &quot;Cannot start yet&quot; — typically rendered next to a row in a list, a step in a workflow, or a heading on a detail page.</p>\n<p><strong>Status:</strong> beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.</p>\n<p>The component is intentionally a static label, not a live region: it renders a <code>&lt;span&gt;</code> with the status text inside and a <code>type</code> prop, rendered as <code>data-type</code>, that the theme or consumer CSS maps to colour. Crucially, the meaning is always carried by the visible text — colour is reinforcement, never the only indicator. WCAG 1.4.1 (Use of Colour) requires this for users who can&#39;t perceive colour.</p>\n<p><code>StatusTag</code> does not announce changes. If the status updating during the user&#39;s session is meaningful (e.g. &quot;Awaiting review&quot; → &quot;Approved&quot;), wrap the tag in a <code>Notification</code> or <code>Alert</code> with <code>aria-live=&quot;polite&quot;</code>, or use <code>Toast</code> for a transient announcement. Use <code>Badge</code> for counts, <code>Tag</code> for non-status keyword labels.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;StatusTag type=&quot;success&quot;&gt;Completed&lt;/StatusTag&gt;\n&lt;StatusTag\n  type=&quot;warning&quot;\n  label=&quot;Status:&quot;\n  &gt;Awaiting review&lt;/StatusTag\n&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<table>\n<thead>\n<tr>\n<th>Prop</th>\n<th>Type</th>\n<th>Default</th>\n<th>Description</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>type</code></td>\n<td><code>&quot;default&quot;</code> | <code>&quot;info&quot;</code> | <code>&quot;success&quot;</code> | <code>&quot;warning&quot;</code> | <code>&quot;error&quot;</code></td>\n<td><code>&quot;default&quot;</code></td>\n<td>The status, rendered as <code>data-type</code>; the themes colour <code>.status-tag[data-type]</code></td>\n</tr>\n<tr>\n<td><code>label</code></td>\n<td>string (optional)</td>\n<td>—</td>\n<td>Hidden text read before the content, because a <code>&lt;span&gt;</code> cannot take a name</td>\n</tr>\n<tr>\n<td><code>children</code></td>\n<td>slot (required)</td>\n<td>—</td>\n<td>The visible status text</td>\n</tr>\n<tr>\n<td><code>...restProps</code></td>\n<td>HTML attributes</td>\n<td>—</td>\n<td>Spread onto the root <code>&lt;span&gt;</code></td>\n</tr>\n</tbody></table>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>No keyboard interactions — this is a passive label</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>role=&quot;status&quot;</code> is NOT applied by default — this component is a static label, not a live region</li>\n<li>Consumers wanting screen reader announcements when status changes should wrap the tag in a <code>Notification</code> or apply <code>aria-live=&quot;polite&quot;</code> themselves</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Showing the current state of a task, application, or item in a list or table</li>\n<li>Annotating rows in a data table or list with their workflow status</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Use <code>Badge</code> for counts (number of items, notifications)</li>\n<li>Use <code>Tag</code> for category labels that aren&#39;t specifically about status</li>\n<li>Use <code>Alert</code> or <code>Notification</code> when status changes need to be announced</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n<h2>Styles</h2>\n<p>The component renders with <code>.status-tag</code> as the root class. No default styles are included.</p>\n<h2>Related components</h2>\n<ul>\n<li><code>badge</code> — count or category label</li>\n<li><code>tag</code> — generic keyword tag</li>\n<li><code>flair</code> — decorative emphasis</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li><a href=\"https://design-system.service.gov.uk/components/tag/\">GOV.UK Tag pattern</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;span&gt;</code> with the status text inside</li>\n<li>The semantics are conveyed by the visible text and (optionally) <code>label</code>, rendered as hidden text in a <code>screen-reader-span</code> because a <code>&lt;span&gt;</code> cannot take a name — colour alone is never the indicator</li>\n<li>Accepts a <code>type</code> prop (<code>&quot;default&quot;</code>, <code>&quot;info&quot;</code>, <code>&quot;success&quot;</code>, <code>&quot;warning&quot;</code>, <code>&quot;error&quot;</code>), rendered as <code>data-type</code> for the theme or consumer CSS, as on <code>alert</code>, <code>badge</code> and <code>banner</code></li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;span&gt;</code></li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"status-tag\" aria-label=\"a tag showing the current status of a task\">StatusTag</div>";
  const svelteSource: string = "// In your Svelte component:\nimport StatusTag from \"lily-design-system-svelte-headless/components/StatusTag/StatusTag.svelte\";\n\n<StatusTag>\n  <!-- content -->\n</StatusTag>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import StatusTag from \"./StatusTag.svelte\";\n<\/script>\n\n<StatusTag\n  type=\"success\"\n  label=\"Order status\">Dispatched</StatusTag\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>StatusTag — Lily Design System</title>
  <meta name="description" content="A small inline label that names the current state of an item — &quot;Completed&quot;, &quot;In review&quot;, &quot;Cannot start yet&quot; — typically rendered next to a row in a list, a step in a workflow, or a heading on a detail page." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/status-tag/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: status-tag</li>
      <li>PascalCase: StatusTag</li>
      <li>Description: a tag showing the current status of a task</li>
      <li>Purpose: Names the current state of an item, such as Completed or In review.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .status-tag</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="status"</code> is NOT applied by default — this component is a static label, not a live region</li>
      <li>Consumers wanting screen reader announcements when status changes should wrap the tag in a <code>Notification</code> or apply <code>aria-live="polite"</code> themselves</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive label</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) (default: —) — Hidden text read before the content</li>
      <li><code>type</code>: "default" | "info" | "success" | "warning" | "error" (default: "default") — The status, rendered as <code>data-type</code>; the themes colour <code>.status-tag[data-type]</code>. Meaning still comes from the text (WCAG 1.4.1)</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;span&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
