<svelte:head>
  <title>Lily + Figma — Lily Design System</title>
  <meta
    name="description"
    content="Lily publishes design tokens for 74 themes in DTCG format. Imports into Figma and Penpot are untested."
  />
</svelte:head>

<section class="page-intro">
  <h1>No maintained Figma library — here's what exists instead</h1>
  <p class="page-intro-tagline">
    We haven't tested importing Lily's design tokens into Figma through
    Tokens Studio or into Penpot.
  </p>
</section>

<section class="prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2>What doesn't exist</h2>
  <p>
    There is no official Lily component library in Figma, and no maintained
    Figma plugin. Building and maintaining a design-tool library well is a
    real, ongoing commitment — Figma component structure, variant naming,
    auto-layout, a publish pipeline of its own — separate from maintaining
    code, and this project has not taken it on.
  </p>

  <h2>What exists today</h2>
  <p>
    Each of the 74 reference themes has its design-token primitives —
    colour, radius, size, border, fluid spacing — published as strict
    <a href="https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/"
      >DTCG 2025.10 format</a
    >
    at
    <a
      href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/themes/tokens"
      ><code>themes/tokens/*.json</code></a
    >, using only the standard colour, dimension and number types (checked by
    bin/check-dtcg-tokens on every test run), plus a resolver
    document that lists all 74 themes as the contexts of one theme modifier.
    What Lily needs beyond the standard sits under the
    com.lilydesignsystem extensions key, which other tools
    ignore: the two fluid spacing tokens are plain rem dimensions holding
    their 1rem floor, and their clamp() parameters ride in the extension, so a
    design tool sees a fixed 1rem gap. To try a theme in Figma, follow these steps.
  </p>
  <ol>
    <li>
      Install the community
      <a href="https://tokens.studio/">Tokens Studio for Figma</a>
      plugin (or Figma's own Variables import, where your plan supports DTCG
      import).
    </li>
    <li>
      Import <code>themes/tokens/{`{theme-slug}`}.json</code> for whichever
      theme you want — for example
      <code>united-kingdom-national-health-service-england-for-patients.json</code>.
    </li>
    <li>
      Compare the imported colours and dimensions with the values in the JSON file.
    </li>
  </ol>
  <p>
    On 2026-10-29, Terrazzo and Style Dictionary 5 loaded the token files
    available at the time without errors or warnings. Terrazzo also read the
    resolver. The files contain colour and shape tokens. They don't include
    ready-made Figma components.
  </p>

  <h2>Is a real Figma library planned?</h2>
  <p>
    Not currently, and it isn't free to promise: see
    <a
      href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/RFC.md#rfc-6-is-45-reference-themes-useful-or-should-this-be-a-token-system"
      >RFC 6</a
    >
    for the open question and what would change the project's mind — most
    usefully, a designer saying specifically what they need from this layer.
    If that's you,
    <a href="mailto:joel@joelparkerhenderson.com">say so</a>
    or open an issue.
  </p>
</section>
