<script lang="ts">
  const intro: string = "<h1>Espana Tarjeta Sanitaria Individual View</h1>\n\n<p>EspanaTarjetaSanitariaIndividualView is a read-only display of a España Tarjeta Sanitaria Individual (TSI), the unique national healthcare identifier also known as CIP-SNS (Código de Identificación Personal del Sistema Nacional de Salud). It renders the value as inline text inside a <code>&lt;span&gt;</code> with <code>aria-label</code> for accessibility. It is the display-only companion to EspanaTarjetaSanitariaIndividualInput.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SummaryList&gt;\n  &lt;SummaryListItem&gt;\n    &lt;dt&gt;Tarjeta Sanitaria Individual&lt;/dt&gt;\n    &lt;dd&gt;&lt;EspanaTarjetaSanitariaIndividualView label=\"TSI\" value=\"BBBB12345678\" /&gt;&lt;/dd&gt;\n  &lt;/SummaryListItem&gt;\n&lt;/SummaryList&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label via <code>aria-label</code></li>\n<li><code>value</code>: string (default: \"\") -- the TSI string to display</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None (passive display-only component)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides accessible name for the displayed identifier</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display a Spanish TSI / CIP-SNS healthcare identifier in a formatted, read-only view.</li>\n<li>Use in patient banners, summary lists, or medical records to show the TSI.</li>\n<li>Use in confirmation screens after identifier entry.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for entering identifiers -- use EspanaTarjetaSanitariaIndividualInput instead.</li>\n<li>Do not use for editable display -- combine with Editable.</li>\n<li>Do not use for other national identifiers -- use the corresponding country-specific view component.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;span&gt;</code> with <code>aria-label</code>. The consumer provides all styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.espana-tarjeta-sanitaria-individual-view</code> class for targeting.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify renders a <code>&lt;span&gt;</code> with the correct class</li>\n<li>Verify <code>aria-label</code> is set from the label prop</li>\n<li>Verify value is displayed as text content</li>\n</ul>\n\n<h2>Domain Knowledge</h2>\n\n<p>The España Tarjeta Sanitaria Individual (TSI) uses a CIP-SNS code that typically begins with 4 digits indicating the Autonomous Community region, followed by a variable mix of alphanumeric characters. The code is printed on the front of the health card, often below the barcode. To obtain the card, España citizens use their DNI (National Identity Document) and non-España citizens use their NIE (Foreigner Identification Number). A 12-digit España Social Security Number (NUSS/NAF) is also required for registration.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>espana-tarjeta-sanitaria-individual-input</code> — an input for entering an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier</li>\n<li><code>france-numero-d-identification-au-repertoire-input</code> — an input for entering a France numéro d'identification au répertoire (NIR) unique national healthcare identifier</li>\n<li><code>france-numero-d-identification-au-repertoire-view</code> — a read-only display of a France numéro d'identification au répertoire (NIR) unique national healthcare identifier</li>\n<li><code>eire-individual-health-identifier-input</code> — an input for entering Eire Individual Health Identifier (IHI) unique national healthcare identifier</li>\n<li><code>eire-individual-health-identifier-view</code> — a read-only display of Eire Individual Health Identifier (IHI) unique national healthcare identifier</li>\n<li><code>tuaisceart-eireann-health-and-care-number-input</code> — an input for entering aTuaisceart Eireann Health and Care (H&amp;C) Number unique national healthcare identifier</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Ministerio de Sanidad: https://www.sanidad.gob.es/</li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;span&gt;</code> with <code>aria-label</code></li>\n<li>Displays the value as text content</li>\n<li>No formatting or validation; consumer provides the value pre-formatted</li>\n<li>Companion to EspanaTarjetaSanitariaIndividualInput for the Input/View pattern</li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"espana-tarjeta-sanitaria-individual-view\">EspanaTarjetaSanitariaIndividualView</span>";
  const svelteSource: string = "// In your Svelte component:\nimport EspanaTarjetaSanitariaIndividualView from \"lily-design-system-svelte-headless/components/EspanaTarjetaSanitariaIndividualView/EspanaTarjetaSanitariaIndividualView.svelte\";\n\n<EspanaTarjetaSanitariaIndividualView label=\"Label\" value=\"Sample value\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import EspanaTarjetaSanitariaIndividualView from \"./EspanaTarjetaSanitariaIndividualView.svelte\";\n<\/script>\n\n<EspanaTarjetaSanitariaIndividualView\n  label=\"TSI\"\n  value=\"BBBB12345678\"\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Espana Tarjeta Sanitaria Individual View — Lily Design System</title>
  <meta name="description" content="EspanaTarjetaSanitariaIndividualView is a read-only display of a España Tarjeta Sanitaria Individual (TSI), the unique national healthcare identifier also known as CIP-SNS (Código de Identificación..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/espana-tarjeta-sanitaria-individual-view/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: espana-tarjeta-sanitaria-individual-view</li>
      <li>PascalCase: EspanaTarjetaSanitariaIndividualView</li>
      <li>Description: a read-only display of an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier</li>
      <li>Purpose: Shows an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier as read-only text, so it is displayed one way wherever it appears. Use the input to collect it.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .espana-tarjeta-sanitaria-individual-view</li>
      <li>Interactive: no</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- this is a passive display-only component</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) — hidden text naming the value, in a <code>.screen-reader-span</code>. Leave it out when a visible caption names the value</li>
      <li><code>value</code>: string (default: <code>""</code>) -- the TSI string to display</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
