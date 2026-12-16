<script lang="ts">
    // A multilingual preview inside a one-language page (tasks.md P93-T7; the Roadmaps tracker, "Document a bilingual preview
    // in a single-language interface"). The session's language (?lang=en or ?lang=cy) sets the whole route: its heading,
    // labels and buttons come from that language's catalogue. The invitation preview is the one part that can be in the
    // other language, or both: each preview loads its own catalogue explicitly with loadMessages(lang) and binds its own
    // message function, never a global locale, so a language that has never loaded (a cold cache) still works. Each preview
    // carries its own lang, and its copy button is named in the session's language. e2e/multilingual-preview.spec.ts.
    import { page } from "$app/state";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import RadioGroup from "#lib/components/RadioGroup/RadioGroup.svelte";
    import { isLang, loadMessages } from "#lib/multilingual-preview/load.ts";
    import type { Lang } from "#lib/multilingual-preview/types.ts";

    const organisation = "Riverside Health Board";
    const link = "https://example.org/invitations/3f9c";

    const asked = page.url.searchParams.get("lang");
    const session: Lang = isLang(asked) ? asked : "en";
    let choice = $state<Lang | "both">(session);
    let copied = $state<Lang | undefined>();
    const previews = $derived<Lang[]>(
        choice === "both" ? [session, session === "en" ? "cy" : "en"] : [choice],
    );

    // The page's title in the session's language once its catalogue has loaded.
    let title = $state("");
    loadMessages(session).then((t) => (title = t.title));

    async function copy(lang: Lang) {
        const messages = await loadMessages(lang);
        await navigator.clipboard?.writeText(messages.invitation(organisation, link));
        copied = lang;
    }
</script>

<svelte:head>
    <title>{title} — Lily Design System</title>
</svelte:head>

{#await loadMessages(session) then t}
    <div lang={session}>
        <Header label="Site header">
            <div class="page-wrapper">
                <h1>{t.title}</h1>
            </div>
        </Header>

        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <p>{t.intro}</p>
            <RadioGroup label={t.messageLanguage}>
                <label
                    ><input
                        type="radio"
                        name="message-language"
                        value="en"
                        bind:group={choice}
                    />
                    {t.languageName.en}</label
                >
                <label
                    ><input
                        type="radio"
                        name="message-language"
                        value="cy"
                        bind:group={choice}
                    />
                    {t.languageName.cy}</label
                >
                <label
                    ><input
                        type="radio"
                        name="message-language"
                        value="both"
                        bind:group={choice}
                    />
                    {t.both}</label
                >
            </RadioGroup>

            {#each previews as lang (lang)}
                <section
                    class="multilingual-preview-message"
                    aria-label={t.languageName[lang]}
                >
                    {#await loadMessages(lang)}
                        <p role="status">{t.loading(t.languageName[lang])}</p>
                    {:then m}
                        <blockquote {lang}>
                            <p>{m.invitation(organisation, link)}</p>
                        </blockquote>
                        <Button onclick={() => copy(lang)}>{t.copy(t.languageName[lang])}</Button>
                    {/await}
                </section>
            {/each}
            <p role="status">{copied ? t.copied : ""}</p>
        </main>
    </div>
{/await}
