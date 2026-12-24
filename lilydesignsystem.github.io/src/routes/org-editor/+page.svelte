<svelte:head>
    <title>Org editor — Lily Design System</title>
    <meta
        name="description"
        content="A textarea with a toolbar of buttons that write Emacs Org mode text: headings, tasks, priorities, planning dates, properties, drawers and contacts. Headless, accessible, and available in ten frameworks."
    />
</svelte:head>

<section class="page-intro">
    <h1>Org editor</h1>
    <p class="page-intro-tagline">
        A <code>&lt;textarea&gt;</code> with a top bar of buttons for
        <a href="https://orgmode.org/">Emacs Org mode</a>. The buttons write Org into the field, so
        the value is plain text: it submits with a form, validates, diffs, goes straight into an
        <code>.org</code> file, and works without JavaScript.
    </p>
</section>

<section
    class="prose"
    style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;"
>
    <h2>What it is, and what it is not</h2>
    <p>
        Twenty-three tools in four groups: structure (heading, promote, demote, lists, checkbox,
        quote, source block), tasks (<code>TODO</code>/<code>DONE</code>, priority, scheduled,
        deadline, timestamp), text (bold, italic, underline, strikethrough, code, verbatim, link)
        and data (property, drawer, contact). Press a tool again over the same text and it comes
        off. The changed text stays selected, so effects stack, and focus returns to the field.
        <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>B</kbd>, <kbd>I</kbd>, <kbd>U</kbd> and <kbd>K</kbd>
        apply bold, italic, underline and link. It is the sibling of the
        <a href="/markdown-editor/">Markdown editor</a>.
    </p>
    <p>
        It is <strong>not</strong> Org mode: it does not parse Org, fold, run Babel, build an agenda
        or export. It is not a WYSIWYG editor, and it ships no CSS and no English: the names of the
        field, the toolbar and every tool are props, and a tool with no name is not shown. Org's own
        words, such as <code>TODO</code>, <code>SCHEDULED:</code> and
        <code>:PROPERTIES:</code>, are syntax that Org reads, not interface text.
    </p>

    <h2>Quick start (Svelte)</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code
            >{`<` +
                `script>
  import { OrgEditor } from "@lilydesignsystem/svelte-org-editor";

  let notes = $state("* Ship the release");
  const labels = {
    todo: "Task", priority: "Priority", scheduled: "Scheduled", deadline: "Deadline",
    bold: "Bold", italic: "Italic", link: "Link", property: "Property", drawer: "Drawer", contact: "Contact",
  };
</` +
                `script>

<OrgEditor
  bind:value={notes}
  label="Notes"
  toolbarLabel="Formatting"
  messages={labels}
  name="notes"
  rows={12}
/>`}</code
        ></pre>
    <p>
        <code>tools</code> chooses and orders the buttons; <code>todoKeywords</code> and
        <code>priorities</code>
        set the cycles; <code>today</code> fixes the date the planning tools write;
        <code>icon</code> replaces a tool's icon.
    </p>

    <h2>Accessibility</h2>
    <ul>
        <li>
            A native <code>&lt;textarea&gt;</code> and native
            <code>&lt;button type="button"&gt;</code>s: form submission, <code>required</code>,
            spellcheck and IME all come from the platform.
        </li>
        <li>
            <code>role="toolbar"</code> with a roving tabindex: one tab stop, <kbd>←</kbd>
            <kbd>→</kbd>
            move between buttons, <kbd>Home</kbd> and <kbd>End</kbd> jump.
        </li>
        <li>
            Icons are decorative; each button's name comes from <code>messages</code>.
            <code>data-group</code> lets your CSS separate the four groups.
        </li>
        <li>
            Edits go through <code>execCommand("insertText")</code>, so native undo and redo keep
            working, and a form reset restores the starting text.
        </li>
    </ul>

    <h2>Every framework</h2>
    <table>
        <thead
            ><tr
                ><th scope="col">Framework</th><th scope="col">Package</th><th scope="col">Use</th
                ></tr
            ></thead
        >
        <tbody>
            <tr
                ><th scope="row">Svelte</th><td><code>@lilydesignsystem/svelte-org-editor</code></td
                ><td><code>&lt;OrgEditor bind:value …&gt;</code></td></tr
            >
            <tr
                ><th scope="row">React</th><td><code>@lilydesignsystem/react-org-editor</code></td
                ><td><code>&lt;OrgEditor value onChange …&gt;</code></td></tr
            >
            <tr
                ><th scope="row">Vue</th><td><code>@lilydesignsystem/vue-org-editor</code></td><td
                    ><code>&lt;OrgEditor v-model …&gt;</code></td
                ></tr
            >
            <tr
                ><th scope="row">Solid</th><td><code>@lilydesignsystem/solid-org-editor</code></td
                ><td><code>&lt;OrgEditor value onChange …&gt;</code></td></tr
            >
            <tr
                ><th scope="row">Angular</th><td
                    ><code>@lilydesignsystem/angular-org-editor</code></td
                ><td><code>&lt;lily-org-editor [(value)] …&gt;</code></td></tr
            >
            <tr
                ><th scope="row">HTML</th><td><code>@lilydesignsystem/html-org-editor</code></td><td
                    ><code>&lt;org-editor&gt;</code>, a custom element</td
                ></tr
            >
            <tr
                ><th scope="row">Web Components</th><td
                    ><code>@lilydesignsystem/web-components-org-editor</code></td
                ><td><code>&lt;lily-org-editor&gt;</code></td></tr
            >
            <tr
                ><th scope="row">Alpine.js</th><td
                    ><code>@lilydesignsystem/alpine-org-editor</code></td
                ><td>a snippet and a plugin: <code>x-data="lilyOrgEditor(options)"</code></td></tr
            >
            <tr
                ><th scope="row">Nunjucks</th><td
                    ><code>@lilydesignsystem/nunjucks-org-editor</code></td
                ><td>the <code>orgEditor</code> macro, plus a browser script</td></tr
            >
            <tr
                ><th scope="row">Blazor</th><td
                    ><code>LilyDesignSystem.Blazor.OrgEditor</code> (NuGet)</td
                ><td><code>&lt;OrgEditor @bind-Value …&gt;</code></td></tr
            >
        </tbody>
    </table>
    <p>Published on npm and NuGet under the names above.</p>
</section>
