<script lang="ts">
    // Controls inside a sortable list's items (tasks.md P77-T4). Each question is a text field the person can edit, with a
    // Remove button and the move buttons, including move to the top and the bottom (P77-T3). The page owns the list.
    //
    // Focus after a remove (components/sortable-list-item/AGENTS.md, "Controls inside an item"): to the next item's Remove
    // button; if the last item was removed, to the new last item's Remove button; if the list is now empty, to the "Add a
    // question" button. Focus never falls to <body>. The polite status line says what happened.
    // e2e/appointment-questions.spec.ts checks it by keyboard alone.
    import { tick } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import SortableList from "#lib/components/SortableList/SortableList.svelte";
    import SortableListItem from "#lib/components/SortableListItem/SortableListItem.svelte";

    type Question = { id: number; text: string };
    let nextId = 4;
    let questions: Question[] = $state([
        { id: 1, text: "Can I take my new tablets with food?" },
        { id: 2, text: "When will I get my blood test results?" },
        { id: 3, text: "Can I drive after the procedure?" },
    ]);
    let status = $state("");

    function move(from: number, to: number) {
        const next = [...questions];
        const [question] = next.splice(from, 1);
        next.splice(to, 0, question);
        questions = next;
        status = `Question moved to position ${to + 1} of ${next.length}.`;
    }

    async function remove(index: number) {
        questions = questions.filter((_, i) => i !== index);
        status = `Question removed. Questions left: ${questions.length}.`;
        await tick();
        const target = questions[Math.min(index, questions.length - 1)];
        const button = target
            ? document.querySelector<HTMLElement>(
                  `[data-question-id="${target.id}"] .appointment-questions-remove`,
              )
            : document.getElementById("appointment-questions-add");
        button?.focus();
    }

    async function add() {
        const id = nextId++;
        questions = [...questions, { id, text: "" }];
        status = `Question ${questions.length} added.`;
        await tick();
        document.querySelector<HTMLElement>(`[data-question-id="${id}"] input`)?.focus();
    }
</script>

<svelte:head>
    <title>Questions for your appointment — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Questions for your appointment</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        Write the questions you want to ask, most important first. You can change a question, move
        it, or remove it. After you remove a question, focus moves to the next question's Remove
        button.
    </p>

    <SortableList label="Your questions, most important first">
        {#each questions as question, index (question.id)}
            {@const n = index + 1}
            <SortableListItem
                data-question-id={question.id}
                moveUpLabel={`Move question ${n} up`}
                moveDownLabel={`Move question ${n} down`}
                moveFirstLabel={`Move question ${n} to the top`}
                moveLastLabel={`Move question ${n} to the bottom`}
                first={index === 0}
                last={index === questions.length - 1}
                onMoveUp={() => move(index, index - 1)}
                onMoveDown={() => move(index, index + 1)}
                onMoveFirst={() => move(index, 0)}
                onMoveLast={() => move(index, questions.length - 1)}
            >
                <TextInput
                    label={`Question ${n}`}
                    bind:value={question.text}
                />
                <Button
                    class="appointment-questions-remove"
                    label={`Remove question ${n}`}
                    onclick={() => remove(index)}>Remove</Button
                >
            </SortableListItem>
        {/each}
    </SortableList>

    <Button
        id="appointment-questions-add"
        onclick={add}>Add a question</Button
    >

    <p
        role="status"
        class="appointment-questions-status"
    >
        {status}
    </p>
</main>
