<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>Hint</h1>\n<p>A hint provides subtle, contextual guidance text associated with a form control. It is typically displayed near an input field to clarify expected formats, explain functionality, or offer examples. The component renders a <code>&lt;p&gt;</code> element with an optional <code>id</code> for linking to a form control via <code>aria-describedby</code>.</p>\n<p><strong>Status:</strong> stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.</p>\n<p>This component is designed to work alongside form inputs where the consumer links the hint to the input using <code>aria-describedby</code> on the input element pointing to the hint&#39;s <code>id</code>. This ensures screen readers announce the hint text when the user focuses the associated input.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=&quot;What is your NHS number?&quot;&gt;\n  &lt;Hint id=&quot;nhs-number-hint&quot;\n    &gt;This is a 10-digit number, like 485 777 3456. You can find it on any letter the NHS has sent\n    you.&lt;/Hint\n  &gt;\n  &lt;TextInput\n    label=&quot;NHS number&quot;\n    inputmode=&quot;numeric&quot;\n    aria-describedby=&quot;nhs-number-hint&quot;\n  /&gt;\n&lt;/Field&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=&quot;Email address&quot;&gt;\n  &lt;Hint id=&quot;email-hint&quot;&gt;We will only use this to send you a confirmation&lt;/Hint&gt;\n  &lt;EmailInput\n    label=&quot;Email address&quot;\n    aria-describedby=&quot;email-hint&quot;\n  /&gt;\n&lt;/Field&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=&quot;Date of birth&quot;&gt;\n  &lt;Hint id=&quot;dob-hint&quot;&gt;For example, 15 3 1984&lt;/Hint&gt;\n  &lt;DateInput\n    label=&quot;Date of birth&quot;\n    aria-describedby=&quot;dob-hint&quot;\n  /&gt;\n&lt;/Field&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>id</code>: string (default: undefined) -- ID for linking via <code>aria-describedby</code> on the associated form control</li>\n<li><code>children</code>: slot (required) -- hint text content</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<p>None -- this component is a passive text element. It is announced by screen readers when the associated form control receives focus.</p>\n<h2>ARIA</h2>\n<ul>\n<li><code>id={id}</code> -- provides a target for <code>aria-describedby</code> on the associated form control</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Use to help the majority of users understand how to answer a form question</li>\n<li>Use to show the expected format of an answer, such as &quot;For example, 15 3 1984&quot; or &quot;Like <a href=\"mailto:name@example.com\">name@example.com</a>&quot;</li>\n<li>Use to explain where users can find the information being asked for</li>\n<li>Use as a single short phrase or sentence -- keep it concise because screen readers read the entire hint aloud</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Do not use for long, detailed explanations -- screen readers read the entire hint aloud, which frustrates users; use InformationCallout instead</li>\n<li>Do not include links inside hint text -- screen readers do not announce that hint text contains a link</li>\n<li>Do not include interactive elements like Details inside hint text -- users in screen reader form mode cannot interact with them</li>\n<li>Do not use as a substitute for a clear Label -- the label should make the question understandable on its own</li>\n<li>Do not use for error messages -- use ErrorMessage instead</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component provides a <code>&lt;p&gt;</code> element with an optional <code>id</code> for linking to a form control via <code>aria-describedby</code>. The consumer provides all visual styling including font size, color, spacing, and position relative to the input.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. The component renders with a <code>.hint</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;p&gt;</code> element with class <code>hint</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>Advice</h2>\n<ul>\n<li><strong>Designers</strong>: Place hint text directly below the label and above the input. Use a lighter color or smaller font to distinguish it from labels and error messages.</li>\n<li><strong>Developers</strong>: Always set the <code>id</code> prop and add <code>aria-describedby</code> to the associated input so screen readers announce the hint when the input is focused.</li>\n</ul>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;p&gt;</code> element containing the children slot</li>\n<li>Accepts an optional <code>id</code> prop for <code>aria-describedby</code> linking with form controls</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;p&gt;</code> for consumer customization</li>\n<li>The consumer is responsible for adding <code>aria-describedby</code> to the associated input</li>\n</ul>\n<h2>Related components</h2>\n<ul>\n<li><code>error-message</code> — an error message associated with a form field</li>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n<li><code>label</code> — a label associated with a form input</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li>WAI Forms Tutorial - Instructions: <a href=\"https://www.w3.org/WAI/tutorials/forms/instructions/\">https://www.w3.org/WAI/tutorials/forms/instructions/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<p class=\"hint\">Enter your full name as shown on your ID</p>";
  const svelteSource: string = "// In your Svelte component:\nimport Hint from \"lily-design-system-svelte-headless/components/Hint/Hint.svelte\";\n\n<Hint>\n  <!-- content -->\n</Hint>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Hint from \"./Hint.svelte\";\n  import TextInput from \"../TextInput/TextInput.svelte\";\n  const hintId = $props.id();\n<\/script>\n\n<label>Reference <TextInput aria-describedby={hintId} /></label>\n<Hint id={hintId}>Use the number on your receipt</Hint>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Hint — Lily Design System</title>
  <meta name="description" content="A hint provides subtle, contextual guidance text associated with a form control. It is typically displayed near an input field to clarify expected formats, explain functionality, or offer examples. The component renders a &lt;p&gt; element with an optional id for linking to a form control via aria-desc…" />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/hint/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: hint</li>
      <li>PascalCase: Hint</li>
      <li>Description: hint text providing guidance for a form field</li>
      <li>Purpose: Gives guidance about a control before the user types, such as the format of a date, and is linked to the control so it is read with its label.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;p&gt;</li>
      <li>CSS class: .hint</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>id=&#123;id&#125;</code> -- provides a target for <code>aria-describedby</code> on the associated form control</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>id</code>: string (default: undefined) -- ID for linking via <code>aria-describedby</code> on the associated form control</li>
      <li><code>children</code>: slot (required) -- hint text content</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html">Checkbox group: select all that apply</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all.html">&#x27;Checkbox group: a &quot;Select all&quot; checkbox&#x27;</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/resolve-conflicts.html">Dialog: settle conflicts one by one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/combobox.html">Field: combobox</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/disabled.html">Field: disabled</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/input-group.html">Field: input group</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/number-field.html">Field: number</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html">Field: a people picker, a select for a few people and a combobox for many</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/required.html">Field: required</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/slider.html">Field: slider</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/switch.html">Field: switch</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/textarea.html">Field: text area</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html">Field: with an error</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html">Field: native validity</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/stack-cluster-inset.html">Flex stack: stack, cluster and inset</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html">Radio group: a follow-up question shown for one answer</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/toast/dismissible-with-a-timer.html">Toast: a confirmation that goes by itself, and a warning that stays</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
