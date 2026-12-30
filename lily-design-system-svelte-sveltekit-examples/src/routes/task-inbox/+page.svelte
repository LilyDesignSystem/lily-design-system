<script lang="ts">
    // A clinical task inbox (tasks.md P91-T3): tasks by queue with counts; status, due date, overdue and unread in words;
    // Done and Snooze named for their task; and the monthly recurrence rule of docs/patterns/recurring-dates. Every name,
    // date and task is made up, and nothing is sent anywhere. e2e/task-inbox.spec.ts holds it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Badge from "#lib/components/Badge/Badge.svelte";
    import RadioGroup from "#lib/components/RadioGroup/RadioGroup.svelte";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";
    import { tick } from "svelte";
    import { monthlyOccurrence } from "./monthly";

    // A fixed "today", so the example reads the same whenever it is opened.
    const TODAY = "2026-12-30";

    type Task = {
        id: string;
        queue: string;
        title: string;
        patient: string;
        due: string;
        unread?: boolean;
        snoozed?: boolean;
        /** A monthly task: the series' first date, and which occurrence `due` is. */
        series?: { first: string; index: number };
    };

    const queues = ["Results", "Repeat prescriptions", "Recurring checks"];

    let tasks = $state<Task[]>([
        {
            id: "potassium",
            queue: "Results",
            title: "Review potassium result",
            patient: "Sam Okoro",
            due: "2026-12-27",
            unread: true,
        },
        {
            id: "xray",
            queue: "Results",
            title: "Review chest X-ray report",
            patient: "Ada Lovelace",
            due: "2026-12-30",
        },
        {
            id: "inhaler",
            queue: "Repeat prescriptions",
            title: "Approve inhaler request",
            patient: "Mary Rees",
            due: "2027-01-02",
            unread: true,
        },
        {
            id: "warfarin",
            queue: "Recurring checks",
            title: "Review warfarin dosing",
            patient: "Omar Bello",
            due: "2026-12-31",
            series: { first: "2026-10-31", index: 2 },
        },
        {
            id: "fridge",
            queue: "Recurring checks",
            title: "Check the vaccine fridge log",
            patient: "No patient",
            due: "2026-12-30",
            series: { first: "2026-12-30", index: 0 },
        },
    ]);

    let queue = $state(queues[0]);
    let message = $state("");
    const shown = $derived(tasks.filter((task) => task.queue === queue));

    const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
    const written = (date: string) => dateFormat.format(new Date(date));

    function dueWords(due: string): string {
        const days = (Date.parse(due) - Date.parse(TODAY)) / 86_400_000;
        if (days === 0) return "Due today";
        if (days === 1) return "Due tomorrow";
        if (days > 1) return `Due in ${days} days`;
        return days === -1 ? "Overdue by 1 day" : `Overdue by ${-days} days`;
    }

    async function done(task: Task) {
        if (task.series) {
            const index = task.series.index + 1;
            task.due = monthlyOccurrence(task.series.first, index);
            task.series.index = index;
            task.snoozed = false;
            task.unread = false;
            message = `Done: ${task.title}. Next due ${written(task.due)}.`;
            return;
        }
        // The task leaves the list, so focus goes to the next one's Done button, or the one before, or the queue.
        const at = shown.indexOf(task);
        const next = shown[at + 1] ?? shown[at - 1];
        tasks = tasks.filter((other) => other.id !== task.id);
        message = `Done: ${task.title}.`;
        await tick();
        document
            .querySelector<HTMLElement>(
                next ? `[data-done="${next.id}"]` : ".task-inbox-queues input:checked",
            )
            ?.focus();
    }

    function snooze(task: Task) {
        task.due = "2026-12-31";
        task.snoozed = true;
        message = `Snoozed until ${written(task.due)}: ${task.title}.`;
    }

    async function read(task: Task) {
        task.unread = false;
        message = `Marked as read: ${task.title}.`;
        // The pressed button is about to go.
        await tick();
        document.querySelector<HTMLElement>(`[data-done="${task.id}"]`)?.focus();
    }
</script>

<svelte:head>
    <title>Task inbox — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Task inbox</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>Made-up tasks, as of <time datetime={TODAY}>{written(TODAY)}</time>. Nothing is sent.</p>

    <RadioGroup
        label="Queue"
        class="task-inbox-queues"
    >
        {#each queues as name (name)}
            <label>
                <input
                    type="radio"
                    name="queue"
                    value={name}
                    bind:group={queue}
                />
                {name} ({tasks.filter((task) => task.queue === name).length})
            </label>
        {/each}
    </RadioGroup>

    <p role="status">{message}</p>

    {#if shown.length === 0}
        <p>There are no tasks in this queue.</p>
    {:else}
        <ul
            class="task-inbox-list"
            aria-label={queue}
        >
            {#each shown as task (task.id)}
                <li data-unread={task.unread ? "" : undefined}>
                    <h2>{task.title}</h2>
                    <p>
                        {#if task.unread}<Badge type="info">Unread</Badge>{/if}
                        <Badge>{task.snoozed ? "Snoozed" : "To do"}</Badge>
                        {#if task.series}<Badge>Every month</Badge>{/if}
                    </p>
                    <p>{task.patient}</p>
                    <p>
                        {dueWords(task.due)}:
                        <time datetime={task.due}>{written(task.due)}</time>
                    </p>
                    <div class="task-inbox-actions">
                        <Button
                            data-done={task.id}
                            onclick={() => done(task)}
                            >Done<ScreenReaderSpan>&nbsp;{task.title}</ScreenReaderSpan></Button
                        >
                        <Button onclick={() => snooze(task)}
                            >Snooze until tomorrow<ScreenReaderSpan
                                >&nbsp;{task.title}</ScreenReaderSpan
                            ></Button
                        >
                        {#if task.unread}
                            <Button onclick={() => read(task)}
                                >Mark as read<ScreenReaderSpan>&nbsp;{task.title}</ScreenReaderSpan
                                ></Button
                            >
                        {/if}
                    </div>
                </li>
            {/each}
        </ul>
    {/if}
    <p>The monthly rule: <code>docs/patterns/recurring-dates/index.md</code>.</p>
</main>

<style>
    .task-inbox-list {
        margin: 0;
        padding: 0;
        list-style: none;
    }
    .task-inbox-list li {
        border-block-end: 1px solid currentColor;
        padding-block: 1rem;
        overflow-wrap: anywhere;
    }
    .task-inbox-list li[data-unread] h2 {
        font-weight: 800;
    }
    .task-inbox-list li:not([data-unread]) h2 {
        font-weight: 400;
    }
    .task-inbox-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    :global(.task-inbox-queues) label {
        display: block;
        min-block-size: 2.75rem;
    }
</style>
