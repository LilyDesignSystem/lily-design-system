<script lang="ts">
    // An agent asks before it acts (tasks.md P82-T4), the recipe recipes/tool-call/permission-request.html made live.
    // Scripted content only: nothing is deleted. The question names the action and its target; Allow and Deny are buttons in
    // a group named by it. Focus moves to the group when the request appears and to the record's summary when it is answered;
    // the outcome is written once into a polite status line. With no answer in a minute the request is denied, never
    // approved. e2e/tool-permission.spec.ts checks it by keyboard, with axe.
    import { onDestroy, tick } from "svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import ButtonGroup from "#lib/components/ButtonGroup/ButtonGroup.svelte";
    import ToolCall from "#lib/components/ToolCall/ToolCall.svelte";
    import ToolCallName from "#lib/components/ToolCallName/ToolCallName.svelte";
    import ToolCallStatus from "#lib/components/ToolCallStatus/ToolCallStatus.svelte";
    import ToolCallInput from "#lib/components/ToolCallInput/ToolCallInput.svelte";

    type Phase = "idle" | "asking" | "allowed" | "denied" | "expired";
    const TIMEOUT_MS = 60_000;
    const FILES = ["drafts/budget-2025-old.txt", "drafts/notes-copy.txt", "drafts/untitled-3.txt"];
    const QUESTION = "Delete 3 files in the Drafts folder?";
    const STATUS_WORD: Record<Phase, string> = {
        idle: "",
        asking: "Waiting for you",
        allowed: "Allowed",
        denied: "Denied",
        expired: "Not answered",
    };
    const OUTCOME: Record<Phase, string> = {
        idle: "",
        asking: "",
        allowed: "Allowed: the 3 files in the Drafts folder were deleted.",
        denied: "Denied: nothing was deleted.",
        expired: "No answer within a minute, so nothing was deleted.",
    };

    let phase = $state<Phase>("idle");
    let outcome = $state("");
    let record = $state<HTMLElement | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function ask() {
        phase = "asking";
        outcome = "";
        timer = setTimeout(() => answer("expired", false), TIMEOUT_MS);
        await tick();
        record?.querySelector<HTMLElement>(".button-group")?.focus();
    }

    async function answer(next: Phase, moveFocus = true) {
        if (phase !== "asking") return;
        clearTimeout(timer);
        phase = next;
        outcome = OUTCOME[next];
        await tick();
        if (moveFocus) record?.querySelector<HTMLElement>("summary")?.focus();
    }

    onDestroy(() => clearTimeout(timer));
</script>

<svelte:head>
    <title>Ask before acting — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Ask before acting</h1>
    <p>
        An invented assistant wants to tidy up your drafts and asks first. Nothing is deleted: the
        outcome is fixed text.
    </p>

    <Button
        type="button"
        onclick={ask}
        disabled={phase === "asking"}>Tidy up my drafts</Button
    >

    {#if phase !== "idle"}
        <div bind:this={record}>
            <ToolCall
                status={phase === "asking" ? "pending" : phase === "allowed" ? "done" : "error"}
                open
            >
                {#snippet summary()}
                    <ToolCallName>delete_files</ToolCallName>
                    <ToolCallStatus
                        status={phase === "asking"
                            ? "pending"
                            : phase === "allowed"
                              ? "done"
                              : "error"}>{STATUS_WORD[phase]}</ToolCallStatus
                    >
                {/snippet}
                <ToolCallInput label="Files">
                    <ul>
                        {#each FILES as name (name)}<li>{name}</li>{/each}
                    </ul>
                </ToolCallInput>
                {#if phase === "asking"}
                    <p id="permission-question">{QUESTION}</p>
                    <ButtonGroup
                        label={QUESTION}
                        aria-labelledby="permission-question"
                        tabindex="-1"
                    >
                        <Button
                            type="button"
                            onclick={() => answer("allowed")}>Allow</Button
                        >
                        <Button
                            type="button"
                            onclick={() => answer("denied")}>Deny</Button
                        >
                    </ButtonGroup>
                {/if}
            </ToolCall>
        </div>
    {/if}
    <p
        role="status"
        class="tool-permission-outcome"
    >
        {outcome}
    </p>
</main>
