<script lang="ts">
    // Move a card by touch (tasks.md P81-T1, the kanban-board spec §16). Native drag and drop does not start from a touch
    // on most phones, so the board names its Move button (messages.moveButton) and a tap on it opens the card's "Move to"
    // list; a tap on a column moves the card there. The labels come from the English label pack, not written by hand.
    // e2e/task-board.spec.ts checks it with touch emulation in Chromium and WebKit.
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import KanbanBoard, {
        type KanbanCard,
        type KanbanColumn,
        type KanbanMessages,
    } from "@lilydesignsystem/svelte-kanban-board";
    import { labelsFor, type LabelPack } from "@lilydesignsystem/svelte-locale-translations";
    import english from "@lilydesignsystem/svelte-locale-translations/en-001";

    const messages = labelsFor("kanban-board", english as unknown as LabelPack) as KanbanMessages;

    const columns: KanbanColumn[] = [
        { id: "todo", title: "To do" },
        { id: "doing", title: "Doing" },
        { id: "done", title: "Done" },
    ];

    let cards: KanbanCard[] = $state([
        { id: "c1", title: "Book the meeting room", columnId: "todo" },
        { id: "c2", title: "Write the agenda", columnId: "todo" },
        { id: "c3", title: "Send the minutes", columnId: "doing" },
    ]);

    function move(cardId: string, toColumnId: string) {
        cards = cards.map((card) =>
            card.id === cardId ? { ...card, columnId: toColumnId } : card,
        );
    }
</script>

<svelte:head>
    <title>Task board — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Task board</h1>
    <p>
        Invented tasks. On a phone, tap a card's Move button, then the column to move it to; with a
        mouse you can also drag it, and with a keyboard press Enter on a card.
    </p>

    <KanbanBoard
        label="Team tasks"
        {columns}
        {cards}
        {messages}
        onMove={move}
    />
</main>
