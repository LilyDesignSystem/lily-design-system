<script lang="ts">
  const intro: string = "<h1>Info State</h1>\n\n<p>An info state is a composition of an optional illustration, a title, an optional description, and an optional action area used to communicate empty, informational, error, or success conditions in place of normal content.</p>\n\n<p>Use it whenever a region of the UI cannot show its usual content — empty search results, an error fetching data, an onboarding placeholder, or a success acknowledgment.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Empty state with action:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InfoState\n  level=\"empty\"\n  title=\"No results found\"\n  description=\"Try adjusting your filters.\"\n&gt;\n  &lt;svg slot=\"illustration\"&gt;...&lt;/svg&gt;\n  &lt;Button slot=\"action\"&gt;Clear filters&lt;/Button&gt;\n&lt;/InfoState&gt;</code></pre>\n\n<p>Error state:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InfoState\n  level=\"error\"\n  title=\"Could not load orders\"\n  description=\"Please try again or contact support.\"\n&gt;\n  &lt;Button slot=\"action\" onclick={retry}&gt;Retry&lt;/Button&gt;\n&lt;/InfoState&gt;</code></pre>\n\n<p>Custom body via children slot:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InfoState level=\"info\" title=\"Welcome\"&gt;\n  &lt;p&gt;Anything you want here.&lt;/p&gt;\n&lt;/InfoState&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>level</code>: \"info\" | \"empty\" | \"error\" | \"success\" (default: \"info\") -- variant</li>\n<li><code>title</code>: string (required) -- section heading text</li>\n<li><code>description</code>: string (optional) -- body text</li>\n<li><code>label</code>: string (optional) -- aria-label override (defaults to <code>title</code>)</li>\n<li><code>illustration</code>: slot (optional) -- visual element above the title</li>\n<li><code>action</code>: slot (optional) -- call-to-action below the description</li>\n<li><code>children</code>: slot (optional) -- replaces the structured layout entirely</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None on the container itself</li>\n<li>Focusable controls inside the <code>action</code> slot follow their own keyboard behavior</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"status\"</code> on the section announces non-disruptive updates</li>\n<li><code>aria-label</code> falls back to the title when no label is provided</li>\n<li><code>data-level</code> exposes the variant for consumer CSS without changing semantics</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for empty results, errors, success acknowledgments, and informational placeholders.</li>\n<li>Use to give users a clear next step via the <code>action</code> slot.</li>\n<li>Use in place of an empty content region so the UI remains explanatory rather than blank.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for blocking modal dialogs (use AlertDialog).</li>\n<li>Do not use for transient toasts or alerts (use Toast or Alert).</li>\n<li>Do not use as a heavyweight error boundary — keep messaging concise.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Provides only the semantic structure (<code>&lt;section&gt;</code> with role, heading, paragraph, illustration and action slots, data-level). All visual treatment, including variant colors, spacing, and illustration sizing, is the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets <code>.info-state</code> and <code>.info-state[data-level=\"error\"]</code>, <code>[data-level=\"empty\"]</code>, <code>[data-level=\"success\"]</code>, <code>[data-level=\"info\"]</code> for variants.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;section&gt;</code> element with class <code>info-state</code></li>\n<li>Verify <code>role=\"status\"</code> is applied</li>\n<li>Verify <code>data-level</code> matches the <code>level</code> prop</li>\n<li>Verify the title renders inside an <code>&lt;h2&gt;</code></li>\n<li>Verify the description renders inside a <code>&lt;p&gt;</code> when provided</li>\n<li>Verify the illustration and action slots render when provided</li>\n<li>Verify <code>aria-label</code> defaults to <code>title</code> and can be overridden by <code>label</code></li>\n<li>Verify children replace the structured layout</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Pair each info state with a clear next-step action — empty states without guidance are dead ends. Differentiate <code>level</code> variants visually with color and iconography.</li>\n<li><strong>Developers</strong>: Use <code>level=\"error\"</code> for recoverable failures and provide a Retry action. Reserve children-slot replacement for cases that genuinely need a custom body.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;section&gt;</code> with <code>role=\"status\"</code> so updates are announced politely by assistive technology</li>\n<li>Sets <code>data-level={level}</code> so consumer CSS can apply variant treatment</li>\n<li>Uses an <code>&lt;h2&gt;</code> for the title and <code>&lt;p&gt;</code> for the description</li>\n<li>Illustration and action are optional slots placed above the title and below the description respectively</li>\n<li>Default <code>aria-label</code> is the title; consumer may override via <code>label</code></li>\n<li>Children, when provided, become the entire body and replace the title/description/action layout</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>panel</code> — a generic content panel with optional heading</li>\n<li><code>loading</code> — a loading indicator, such as text, or image, or animation</li>\n<li><code>skeleton</code> — a placeholder loading animation for content</li>\n<li><code>alert</code> — a status message for important information or feedback</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status</li>\n<li>Nielsen Norman empty state guidance: https://www.nngroup.com/articles/empty-state-interface-design/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"info-state\" aria-label=\"a composition of illustration, title, description, and action for empty, error, or info states\">InfoState</div>";
  const svelteSource: string = "// In your Svelte component:\nimport InfoState from \"lily-design-system-svelte-headless/components/InfoState/InfoState.svelte\";\n\n<InfoState>\n  <!-- content -->\n</InfoState>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import InfoState from \"./InfoState.svelte\";\n<\/script>\n\n<InfoState\n  level=\"empty\"\n  title=\"No matching projects\"\n  description=\"Try searching by project number.\"\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Info State — Lily Design System</title>
  <meta name="description" content="An info state is a composition of an optional illustration, a title, an optional description, and an optional action area used to communicate empty, informational, error, or success conditions in p..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/info-state/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: info-state</li>
      <li>PascalCase: InfoState</li>
      <li>Description: a composition of illustration, title, description, and action for empty, error, or info states</li>
      <li>Purpose: Tells people why a screen is empty or unavailable, with an illustration, a message and a next step.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;section&gt;</li>
      <li>CSS class: .info-state</li>
      <li>Interactive: no (focusable controls inside action slot manage their own behavior)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="status"</code> on section</li>
      <li><code>aria-label</code> defaults to title; overridable via label prop</li>
      <li><code>data-level</code> attribute exposes variant for CSS</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None on container</li>
      <li>Focusable children inside the action slot follow their own keyboard behavior</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>level</code>: "info" | "empty" | "error" | "success" (default: "info")</li>
      <li><code>title</code>: string (required)</li>
      <li><code>description</code>: string (optional)</li>
      <li><code>label</code>: string (optional)</li>
      <li><code>illustration</code>: slot (optional)</li>
      <li><code>action</code>: slot (optional)</li>
      <li><code>children</code>: slot (optional) -- replaces structured layout</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
