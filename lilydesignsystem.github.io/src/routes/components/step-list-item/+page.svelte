<script lang="ts">
  const intro: string = "<h1>Step List Item</h1>\n\n<p>A step list item is one step in a step list with a status of waiting, in-progress, finished, or error. It uses a semantic <code>&lt;li&gt;</code> element and emits <code>data-status</code> so consumer CSS can render the visual indicator.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;StepListItem status=\"in-progress\" current&gt;Address&lt;/StepListItem&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;StepListItem status=\"error\" label=\"Payment failed\"&gt;\n  &lt;strong&gt;Payment&lt;/strong&gt;\n  &lt;span&gt;Card declined&lt;/span&gt;\n&lt;/StepListItem&gt;</code></pre>\n\n";
  const rest: string = "<h2>Composition</h2>\n\n<p>Step List Item is the child of Step List in the <code>*List</code>/<code>*ListItem</code> pattern. See StepList for full usage.</p>\n\n<h2>Props</h2>\n\n<ul>\n<li><code>status</code>: \"waiting\" | \"in-progress\" | \"finished\" | \"error\" (default: \"waiting\") -- emitted as data-status</li>\n<li><code>current</code>: boolean (default: false) -- when true, renders aria-current=\"step\"</li>\n<li><code>label</code>: string (optional) -- aria-label override</li>\n<li><code>children</code>: slot -- step content (typically title and description)</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None at this level — keyboard behavior lives on any interactive children.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>The <code>&lt;li&gt;</code> element provides list-item semantics</li>\n<li><code>aria-current=\"step\"</code> is set when <code>current</code> is true</li>\n<li><code>aria-label</code> is set when <code>label</code> is provided</li>\n<li><code>data-status</code> is a CSS hook for status-driven styling</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as a child of StepList to mark a single stage.</li>\n<li>Use the <code>error</code> status to flag a step that requires correction.</li>\n<li>Use <code>current</code> for the user's active step.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a StepList — the <code>&lt;ol&gt;</code> parent provides correct list semantics.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;li&gt;</code> with no styling. The status indicator (icon, color, connector line) and any visual layout are the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>step-list-item</code> class. Use <code>data-status</code> to distinguish waiting/in-progress/finished/error visual states.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;li&gt;</code> element with class <code>step-list-item</code></li>\n<li>Verify <code>data-status</code> reflects the <code>status</code> prop (default <code>\"waiting\"</code>)</li>\n<li>Verify <code>aria-current=\"step\"</code> is set when <code>current</code> is true and absent when false</li>\n<li>Verify <code>aria-label</code> equals the <code>label</code> prop when provided</li>\n<li>Verify children render inside the list item</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Choose distinct visual treatments per status. Keep step labels short and the optional description specific.</li>\n<li><strong>Developers</strong>: Use the <code>error</code> status to signal a failed step. Pair <code>current</code> with the parent's <code>current</code> index for consistent ARIA and CSS state.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a semantic <code>&lt;li class=\"step-list-item\"&gt;</code> element</li>\n<li><code>data-status</code> reflects the <code>status</code> prop (default <code>\"waiting\"</code>)</li>\n<li><code>aria-current=\"step\"</code> is set when <code>current</code> is true</li>\n<li><code>aria-label</code> is set when the optional <code>label</code> prop is provided</li>\n<li>Children render the step's title and optional description</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>step-list</code> — an ordered list of step items showing progress through a multi-step process</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA aria-current: https://www.w3.org/TR/wai-aria-1.2/#aria-current</li>\n<li>Ant Design Steps: https://ant.design/components/steps</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"step-list-item\" aria-label=\"one step in a step list with status of waiting, in progress, finished, or error\">StepListItem</div>";
  const svelteSource: string = "// In your Svelte component:\nimport StepListItem from \"lily-design-system-svelte-headless/components/StepListItem/StepListItem.svelte\";\n\n<StepListItem>\n  <!-- StepListItem content -->\n</StepListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import StepList from \"../StepList/StepList.svelte\";\n  import StepListItem from \"./StepListItem.svelte\";\n<\/script>\n\n<StepList\n  label=\"Checkout\"\n  current={1}\n>\n  <StepListItem status=\"finished\">Cart</StepListItem>\n  <StepListItem\n    status=\"in-progress\"\n    current\n    label=\"Step 2 of 3: Shipping\"\n  >\n    Shipping\n  </StepListItem>\n  <StepListItem status=\"waiting\">Payment</StepListItem>\n</StepList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Step List Item — Lily Design System</title>
  <meta name="description" content="A step list item is one step in a step list with a status of waiting, in-progress, finished, or error. It uses a semantic &lt;li&gt; element and emits data-status so consumer CSS can render the visual in..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/step-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: step-list-item</li>
      <li>PascalCase: StepListItem</li>
      <li>Description: one step in a step list with status of waiting, in progress, finished, or error</li>
      <li>Purpose: Holds one step, waiting, in progress, finished or in error.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .step-list-item</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>&lt;li&gt; provides list-item semantics</li>
      <li><code>data-current</code> when <code>current</code> is true; the component sets no <code>aria-current</code></li>
      <li>aria-label set when label prop is provided</li>
      <li>data-status is a CSS hook for status-driven styling</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None at this level — interactive behavior lives on children</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>status</code>: "waiting" | "in-progress" | "finished" | "error" (default: "waiting")</li>
      <li><code>current</code>: boolean (default: false)</li>
      <li><code>label</code>: string (optional)</li>
      <li><code>children</code>: slot</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
