<script lang="ts">
    // A command palette whose first character picks the scope (tasks.md P82-T6), the recipe
    // recipes/command/scoped-search.html made live. The prefixes and every word are this page's: ">" commands, "@"
    // symbols, ":" a line, and no prefix for files. When the scope changes, the palette (and so its listbox) is relabelled
    // with the scope's name and the polite status line says it once; typing within a scope says nothing.
    // Scripted content only. e2e/command-scopes.spec.ts types each prefix and reads the scope and the list's name.
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Command from "#lib/components/Command/Command.svelte";

    type Scope = { prefix: string; name: string; said: string; items: string[] };
    const SCOPES: Scope[] = [
        {
            prefix: ">",
            name: "Commands",
            said: "Searching commands",
            items: ["Save all", "Close editor", "Toggle sidebar"],
        },
        {
            prefix: "@",
            name: "Symbols",
            said: "Searching symbols",
            items: ["budgetTotal", "totalByMonth", "formatAmount"],
        },
        { prefix: ":", name: "Go to line", said: "Going to a line", items: [] },
        {
            prefix: "",
            name: "Files",
            said: "Searching files",
            items: ["src/budget.ts", "src/paths.ts", "README.md"],
        },
    ];

    let query = $state("");
    let chosen = $state("");
    const scope = $derived(SCOPES.find((s) => s.prefix && query.startsWith(s.prefix)) ?? SCOPES[3]);
    const term = $derived(query.slice(scope.prefix.length).trim());
    const options = $derived.by(() => {
        if (scope.prefix === ":") return /^\d+$/.test(term) ? [`Line ${term}`] : [];
        return scope.items.filter((i) => i.toLowerCase().includes(term.toLowerCase()));
    });

    // Said once per change of scope, not on every key.
    let said = $state("");
    let lastScope = "";
    $effect(() => {
        if (scope.name !== lastScope) {
            if (lastScope) said = scope.said;
            lastScope = scope.name;
        }
    });
</script>

<svelte:head>
    <title>Command scopes — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Command scopes</h1>
    <p id="command-scopes-help">
        Type to find a file. Start with &gt; for commands, @ for symbols, or : and a number for a
        line.
    </p>

    <Command
        label={scope.name}
        bind:value={query}
    >
        {#each options as option (option)}
            <div
                role="option"
                aria-selected="false"
                tabindex="-1"
                onclick={() => (chosen = option)}
                onkeydown={() => {}}
            >
                {option}
            </div>
        {/each}
    </Command>
    <p
        role="status"
        class="command-scopes-scope"
    >
        {said}
    </p>
    {#if chosen}<p class="command-scopes-chosen">Chosen: {chosen}</p>{/if}
</main>
