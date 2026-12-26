import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    inject,
    signal,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { SortableList } from "../components/SortableList";
import { SortableListItem } from "../components/SortableListItem";

// A list a person puts in order (tasks.md P77-T1 and P77-T2), ported from the SvelteKit reference. Each item has a "Move
// up" and a "Move down" button, so nothing needs dragging (WCAG 2.5.7). The page owns the list and reorders it; the item
// keeps focus on the pressed button, so pressing again keeps moving the same item. Because focus does not move, a screen
// reader does not re-read the item's place: the polite status line says it, in the page's own words.
// e2e/sortable-priorities.spec.ts checks it by keyboard alone.

@Component({
    selector: "lily-sortable-priorities-page",
    standalone: true,
    imports: [BackLink, SortableList, SortableListItem],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Put a list in order</h1>
            <p>
                Put what you want to talk about in order, most important first. Each topic has a button to move it up
                and a button to move it down. Focus stays on the button you press, so you can press it again.
            </p>

            <lily-sortable-list label="What you want to talk about, most important first">
                @for (topic of topics(); track topic; let index = $index, last = $last) {
                    <li
                        lily-sortable-list-item
                        [moveUpLabel]="'Move ' + topic + ' up'"
                        [moveDownLabel]="'Move ' + topic + ' down'"
                        [first]="index === 0"
                        [last]="last"
                        (moveUp)="move(topic, -1)"
                        (moveDown)="move(topic, 1)"
                    >
                        <span class="sortable-priorities-topic">{{ topic }}</span>
                    </li>
                }
            </lily-sortable-list>

            <p
                role="status"
                class="sortable-priorities-status"
            >
                {{ status() }}
            </p>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SortablePrioritiesPage {
    private readonly changeDetector = inject(ChangeDetectorRef);
    protected readonly topics = signal([
        "My new tablets",
        "Trouble sleeping",
        "Blood test results",
        "Pain in my knee",
        "A letter for work",
    ]);
    protected readonly status = signal("");

    // By name, not by the index the template last rendered: zoneless Angular renders after the click, so a second press
    // that arrives first would carry the old index and move a different topic.
    protected move(topic: string, by: number): void {
        const next = [...this.topics()];
        const from = next.indexOf(topic);
        const to = from + by;
        if (from < 0 || to < 0 || to >= next.length) return;
        next.splice(from, 1);
        next.splice(to, 0, topic);
        this.topics.set(next);
        this.status.set(`${topic} moved to position ${to + 1} of ${next.length}.`);
        // Finish moving the keyed row before the button restores focus. Otherwise a
        // later render can detach it between the next Space keydown and keyup.
        this.changeDetector.detectChanges();
    }
}
