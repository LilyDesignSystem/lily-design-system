<script lang="ts">
    // A list a person puts in order (spec/lessons/svelte-sortable-list, P77-T1 and P77-T2). Each item has a "Move up" and
    // a "Move down" button, so nothing needs dragging (WCAG 2.5.7). The page owns the list and reorders it; the item keeps
    // focus on the pressed button, so pressing again keeps moving the same item. Because focus does not move, a screen
    // reader does not re-read the item's place: the polite status line says it, in the page's own words.
    // e2e/sortable-priorities.spec.ts checks it by keyboard alone.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import SortableList from "#lib/components/SortableList/SortableList.svelte";
    import SortableListItem from "#lib/components/SortableListItem/SortableListItem.svelte";

    let topics = $state([
        "My new tablets",
        "Trouble sleeping",
        "Blood test results",
        "Pain in my knee",
        "A letter for work",
    ]);
    let status = $state("");

    function move(from: number, to: number) {
        const next = [...topics];
        const [topic] = next.splice(from, 1);
        next.splice(to, 0, topic);
        topics = next;
        status = `${topic} moved to position ${to + 1} of ${next.length}.`;
    }
</script>

<svelte:head>
    <title>Put a list in order — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Put a list in order</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        Put what you want to talk about in order, most important first. Each topic has a button to
        move it up and a button to move it down. Focus stays on the button you press, so you can
        press it again.
    </p>

    <SortableList label="What you want to talk about, most important first">
        {#each topics as topic, index (topic)}
            <SortableListItem
                moveUpLabel={`Move ${topic} up`}
                moveDownLabel={`Move ${topic} down`}
                first={index === 0}
                last={index === topics.length - 1}
                onMoveUp={() => move(index, index - 1)}
                onMoveDown={() => move(index, index + 1)}
            >
                <span class="sortable-priorities-topic">{topic}</span>
            </SortableListItem>
        {/each}
    </SortableList>

    <p
        role="status"
        class="sortable-priorities-status"
    >
        {status}
    </p>
</main>
