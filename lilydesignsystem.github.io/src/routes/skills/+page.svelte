<svelte:head>
  <title>Lily + Claude Code — Lily Design System</title>
  <meta
    name="description"
    content="38 Claude Skills give Claude Code a curated, loadable entry point into Lily Design System — general concepts, per-framework umbrellas, and per-subproject deep dives for the headless library and the *-picker helpers."
  />
</svelte:head>

<section class="page-intro">
  <h1>Skills on AI agents make Lily even easier</h1>
  <p class="page-intro-tagline">
    Lily ships focused skills — general, per-framework, and
    per-subproject — so an agent loads exactly the context it needs and
    nothing it doesn't.
  </p>
</section>

<section class="section prose" style="margin: 0 auto;">
  <h2>What skill do you want?</h2>
  <p>
    Each tier answers a different question. Load the general skill when you
    don't know Lily yet. Load a framework skill when you know your framework
    but not which subproject you need. Load a headless-skill or
    helpers-skill directly when you already know exactly what you're
    working on.
  </p>

  <ul>
    <li>
      <strong>General / maintainer</strong> — "What is Lily?" / "How is this
      monorepo put together?" —
      <a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-skill"
        ><code>lily-design-system-skill</code></a
      >,
      <a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-maintainer-skill"
        ><code>lily-design-system-maintainer-skill</code></a
      >
    </li>
    <li>
      <strong>Framework umbrella</strong> — "What's available for
      {`{framework}`}, and which piece do I need?" — 9, one
      <code>{`{framework}`}-skill</code> each
    </li>
    <li>
      <strong>Headless / helpers</strong> — "How exactly do I use
      {`{framework}`}'s components / *-picker helpers?" — 18, one
      <code>{`{framework}`}-headless-skill</code> and one
      <code>{`{framework}`}-helpers-skill</code> each
    </li>
  </ul>

  <h2>9 frameworks</h2>
  <p>
    Each row links to three skills. The umbrella skill guides you to the headless
    and helpers skills and covers the framework’s example app where available.
  </p>

  <table>
    <thead>
      <tr>
        <th>Framework</th>
        <th>Umbrella</th>
        <th>Headless</th>
        <th>Helpers</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Angular</td>
        <td><a aria-label="Angular umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-angular-skill">skill</a></td>
        <td><a aria-label="Angular headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-angular-headless-skill">skill</a></td>
        <td><a aria-label="Angular helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-angular-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Blazor</td>
        <td><a aria-label="Blazor umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-blazor-skill">skill</a></td>
        <td><a aria-label="Blazor headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-blazor-headless-skill">skill</a></td>
        <td><a aria-label="Blazor helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-blazor-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>HTML</td>
        <td><a aria-label="HTML umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-html-skill">skill</a></td>
        <td><a aria-label="HTML headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-html-headless-skill">skill</a></td>
        <td><a aria-label="HTML helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-html-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Nunjucks</td>
        <td><a aria-label="Nunjucks umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-nunjucks-skill">skill</a></td>
        <td><a aria-label="Nunjucks headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-nunjucks-headless-skill">skill</a></td>
        <td><a aria-label="Nunjucks helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-nunjucks-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>React</td>
        <td><a aria-label="React umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-react-skill">skill</a></td>
        <td><a aria-label="React headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-react-headless-skill">skill</a></td>
        <td><a aria-label="React helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-react-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Solid</td>
        <td><a aria-label="Solid umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-solid-skill">skill</a></td>
        <td><a aria-label="Solid headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-solid-headless-skill">skill</a></td>
        <td><a aria-label="Solid helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-solid-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Svelte</td>
        <td><a aria-label="Svelte umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-svelte-skill">skill</a></td>
        <td><a aria-label="Svelte headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-svelte-headless-skill">skill</a></td>
        <td><a aria-label="Svelte helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-svelte-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Vue</td>
        <td><a aria-label="Vue umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-vue-skill">skill</a></td>
        <td><a aria-label="Vue headless skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-vue-headless-skill">skill</a></td>
        <td><a aria-label="Vue helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-vue-helpers-skill">skill</a></td>
      </tr>
      <tr>
        <td>Web Components</td>
        <td><a aria-label="Web Components umbrella skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-web-components-skill">skill</a></td>
        <td>
          <a
            aria-label="Web Components headless skill"
            href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-web-components-headless-skill"
            >skill</a
          >
          (639/674)
        </td>
        <td><a aria-label="Web Components helpers skill" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-web-components-helpers-skill">skill</a></td>
      </tr>
    </tbody>
  </table>
  <p>
    Web Components has no example app yet. Its headless catalog includes 639 of the
    674 components. The other 35 are permanently excluded from the native custom element catalog.
  </p>

  <h2><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-alpine-headless-skill">Alpine.js</a></h2>
  <p>One skill covers the components, helpers and example app.</p>

  <h2>Native apps</h2>
  <ul>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-maui-skill">.NET MAUI</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-swift-skill">SwiftUI (Swift)</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-kotlin-skill">Jetpack Compose (Kotlin)</a></li>
  </ul>

  <h2>Tasks</h2>
  <ul>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-install">Install Lily</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-add-component">Add a component to Lily</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-theme">Create a theme</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-migrate-from-bootstrap">Migrate from Bootstrap</a></li>
    <li><a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-compose-journey">Build a multi-step user journey</a></li>
  </ul>

  <h2>Add one skill</h2>
  <p>Clone the <a href="https://github.com/LilyDesignSystem/lily-design-system">Lily Design System</a> repository to get all 38 skills. This example opens the Svelte skill folder.</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0"><code>{`git clone https://github.com/LilyDesignSystem/lily-design-system
cd lily-design-system/lily-design-system-svelte-skill`}</code></pre>
  <p>Copy the entire folder containing <a href="https://code.claude.com/docs/en/skills"><code>SKILL.md</code></a> into your agent’s skills directory.</p>
</section>
