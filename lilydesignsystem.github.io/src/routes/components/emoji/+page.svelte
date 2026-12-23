<script lang="ts">
  const intro: string = "<h1>Emoji</h1>\n\n<p>An emoji component wraps an emoji character with proper accessibility semantics so that screen readers announce a meaningful description instead of attempting to read the raw Unicode character. This ensures emoji usage in interfaces is accessible to all users.</p>\n\n<p>The component renders a <code>&lt;span&gt;</code> with <code>role=\"img\"</code> and a required <code>aria-label</code>, treating the emoji as an image with an accessible name. This approach is recommended for any emoji that conveys meaning, as opposed to purely decorative emoji which should be hidden from assistive technology.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Status indicator with meaningful emoji:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Emoji emoji=\"✅\" label=\"Approved\" /&gt;</code></pre>\n\n<p>Warning emoji alongside alert text:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Emoji emoji=\"⚠️\" label=\"Warning\" /&gt; This action cannot be undone.</code></pre>\n\n<p>Reaction emoji in a message:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Emoji emoji=\"👍\" label=\"Thumbs up\" /&gt;\n&lt;Emoji emoji=\"❤️\" label=\"Love\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>emoji</code>: string (required) -- the emoji character(s) to display</li>\n<li><code>label</code>: string (required) -- accessible name describing the emoji for screen readers</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive inline display element.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- identifies the emoji as an image for assistive technologies</li>\n<li><code>aria-label</code> -- provides a textual description of the emoji character for screen readers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display a single emoji character with an accessible name for screen readers.</li>\n<li>Use when the emoji conveys meaning and needs to be announced with a descriptive label.</li>\n<li>Use in interfaces where emoji supplement text content, such as status indicators, reactions, or labels.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for selecting emojis -- use EmojiCharacterRadioGroup instead.</li>\n<li>Do not use for decorative icons -- use Icon instead.</li>\n<li>Do not use for purely decorative emoji that add no informational value; hide those with <code>aria-hidden=\"true\"</code> instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;span&gt;</code> with <code>role=\"img\"</code> and a required <code>aria-label</code> to ensure emoji are announced meaningfully by screen readers. The consumer provides all visual styling such as font size, spacing, and color adjustments.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.emoji</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;span&gt;</code> element with class <code>emoji</code></li>\n<li>Verify role=\"img\"` -- identifies the emoji as an image for assistive technologies</li>\n<li>Verify aria-label` -- provides a textual description of the emoji character for screen readers</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure emoji are large enough to be recognizable and are not the sole means of conveying information. Pair emoji with text labels when clarity is important.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> that conveys the emoji's meaning in context, not just its Unicode name (e.g., \"Approved\" rather than \"Check mark\").</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;span&gt;</code> with <code>role=\"img\"</code> to treat the emoji as an image element</li>\n<li>Requires an <code>aria-label</code> describing the emoji meaning for screen readers</li>\n<li>Displays the emoji character as text content inside the span</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;span&gt;</code> element for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>emoji-character-radio-group</code> — a picker for browsing and selecting emoji characters</li>\n<li><code>character</code> — a single character display element</li>\n<li><code>icon</code> — a container for displaying an icon</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span\">MDN span element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"emoji\" role=\"img\" aria-label=\"thumbs up\">👍</span>";
  const svelteSource: string = "// In your Svelte component:\nimport Emoji from \"lily-design-system-svelte-headless/components/Emoji/Emoji.svelte\";\n\n<Emoji>\n  <!-- content -->\n</Emoji>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Emoji from \"./Emoji.svelte\";\n<\/script>\n\n<Emoji\n  emoji=\"👍\"\n  label=\"Thumbs up\"\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Emoji — Lily Design System</title>
  <meta name="description" content="An emoji component wraps an emoji character with proper accessibility semantics so that screen readers announce a meaningful description instead of attempting to read the raw Unicode character. Thi..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/emoji/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: emoji</li>
      <li>PascalCase: Emoji</li>
      <li>Description: a single emoji character with accessible name</li>
      <li>Purpose: Shows an emoji with a spoken name, so screen readers announce what it means.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .emoji</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- identifies the emoji as an image for assistive technologies</li>
      <li><code>aria-label</code> -- provides a textual description of the emoji character for screen readers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>emoji</code>: string (required) -- the emoji character(s) to display</li>
      <li><code>label</code>: string (required) -- accessible name describing the emoji for screen readers</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
