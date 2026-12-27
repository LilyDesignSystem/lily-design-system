import type { JSX } from "@solidjs/web";
import { For, createSignal } from "solid-js";
import { BackLink, SortableList, SortableListItem } from "@lilydesignsystem/solid-headless";

// A list a person puts in order (tasks.md P77-T1 and P77-T2), ported from the SvelteKit reference as in the React app. Each
// item has a "Move up" and a "Move down" button, so nothing needs dragging (WCAG 2.5.7). The page owns the list and
// reorders it; the item keeps focus on the pressed button, so pressing again keeps moving the same item. Because focus does
// not move, a screen reader does not re-read the item's place: the polite status line says it, in the page's own words.
// e2e/sortable-priorities.spec.ts checks it by keyboard alone.

const TOPICS = [
    "My new tablets",
    "Trouble sleeping",
    "Blood test results",
    "Pain in my knee",
    "A letter for work",
];

export default function SortablePriorities(): JSX.Element {
    const [topics, setTopics] = createSignal(TOPICS);
    const [status, setStatus] = createSignal("");

    // By name, not by index: a second press can come before the first move has rendered.
    function move(topic: string, step: -1 | 1) {
        setTopics((list) => {
            const from = list.indexOf(topic);
            const to = from + step;
            if (to < 0 || to >= list.length) return list;
            const next = [...list];
            next.splice(from, 1);
            next.splice(to, 0, topic);
            setStatus(`${topic} moved to position ${to + 1} of ${next.length}.`);
            return next;
        });
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Put a list in order</h1>
            <p>
                Put what you want to talk about in order, most important first. Each topic has a
                button to move it up and a button to move it down. Focus stays on the button you
                press, so you can press it again.
            </p>

            <SortableList label="What you want to talk about, most important first">
                <For each={topics()}>
                    {(topic, index) => (
                        <SortableListItem
                            moveUpLabel={`Move ${topic} up`}
                            moveDownLabel={`Move ${topic} down`}
                            first={index() === 0}
                            last={index() === topics().length - 1}
                            onMoveUp={() => move(topic, -1)}
                            onMoveDown={() => move(topic, 1)}
                        >
                            <span class="sortable-priorities-topic">{topic}</span>
                        </SortableListItem>
                    )}
                </For>
            </SortableList>

            <p
                role="status"
                class="sortable-priorities-status"
            >
                {status()}
            </p>
        </main>
    );
}
