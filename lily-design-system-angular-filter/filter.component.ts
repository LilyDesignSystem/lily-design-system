import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    afterNextRender,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    signal,
    viewChild,
} from "@angular/core";
import { FilterGroupView } from "./filter-group-view.component";
import { FilterHost, type FilterLabels } from "./filter-host";
import {
    EMPTY_FILTER,
    addNode,
    clearFilter,
    createGroup,
    createRule,
    formatFilter,
    removeNode,
    updateNode,
    type FilterField,
    type FilterGroup,
    type FilterOutputFormat,
    type FilterRule,
    type SqlDialect,
} from "./filter-model";

export type { FilterLabels } from "./filter-host";

/** The number the user sees for each rule: its place in reading order across the whole filter. */
function numberRules(root: FilterGroup): Map<string, number> {
    const numbers = new Map<string, number>();
    let n = 0;
    const walk = (g: FilterGroup) => {
        for (const child of g.children) {
            if (child.type === "rule") numbers.set(child.id, ++n);
            else walk(child);
        }
    };
    walk(root);
    return numbers;
}

/**
 * A headless filter builder: conditions and groups over typed fields, written out as JSON, SQL, MongoDB, OData or a predicate.
 * `[(value)]` binds the filter; every change is a new object, never a mutation (`valueChange` reports it).
 */
@Component({
    selector: "lily-filter",
    standalone: true,
    imports: [FilterGroupView],
    providers: [{ provide: FilterHost, useExisting: forwardRef(() => Filter) }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div #rootEl class="filter {{ className() }}" role="group" [attr.aria-label]="label()" [attr.data-readonly]="readonly() ? '' : null">
      @if (labels().summary; as summary) {
        <p class="filter-summary">{{ summary(numbers().size) }}</p>
      }
      @if (labels().clearAll && !readonly() && (value().children.length > 0 || value().not)) {
        <button type="button" class="filter-clear-all" (click)="clearAll()">{{ labels().clearAll }}</button>
      } @else if (canUndoClear()) {
        <button type="button" class="filter-undo-clear-all" (click)="undoClearAll()">{{ labels().undoClearAll }}</button>
      }
      @for (reset of [resets()]; track reset) {
        <lily-filter-group-view [group]="value()" [depth]="1" [parentId]="null" />
      }
      @if (format() && labels().output) {
        <div class="filter-output" role="group" [attr.aria-label]="labels().output" [attr.data-format]="format()">
          <pre class="filter-output-text">{{ output() }}</pre>
        </div>
      }
      <p class="filter-status" aria-live="polite">{{ status() }}</p>
    </div>
  `,
})
export class Filter extends FilterHost {
    /** Accessible name of the whole filter. */
    readonly label = input.required<string>();
    /** What can be filtered on. */
    readonly fields = input.required<FilterField[]>();
    readonly labels = input.required<FilterLabels>();
    /** The filter. Two-way bindable. */
    readonly value = model<FilterGroup>(EMPTY_FILTER());
    /** Show the filter written out in this format under the builder. Needs `labels.output`. */
    readonly format = input<FilterOutputFormat | undefined>(undefined);
    /** SQL dialect for `format="sql"`. Default `ansi`. */
    readonly dialect = input<SqlDialect>("ansi");
    /** The deepest group nesting offered (1 = no nested groups). Default 3. */
    readonly maxDepth = input<number>(3);
    /** Show the filter without letting it be edited. */
    readonly readonly = input<boolean>(false);
    readonly className = input<string>("");

    protected readonly status = signal("");
    private readonly rootRef = viewChild.required<ElementRef<HTMLDivElement>>("rootEl");
    private readonly injector = inject(Injector);

    // Form reset (tasks.md P10-T9): inside a <form>, a reset rewrites every editor field's DOM to its empty default
    // without telling this component, so the fields would show "" while `value` keeps the user's filter. Restore the
    // filter it started with, one tick later (after the browser has reset the DOM) and not when the reset was
    // cancelled, and re-create the editor (`resets` keys it) so every field, touched or not, is redrawn from the
    // model. Same as the Svelte reference.
    protected readonly resets = signal(0);
    private initialValue: FilterGroup | null = null;

    constructor() {
        super();
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            this.initialValue = this.value();
            const form = this.rootRef().nativeElement.closest("form");
            if (!form) return;
            let timer: ReturnType<typeof setTimeout> | undefined;
            const onReset = (event: Event) => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    if (event.defaultPrevented || !this.initialValue) return;
                    this.value.set(this.initialValue);
                    this.resets.update((n) => n + 1);
                }, 0);
            };
            form.addEventListener("reset", onReset);
            destroyRef.onDestroy(() => {
                clearTimeout(timer);
                form.removeEventListener("reset", onReset);
            });
        });
    }

    private readonly fieldMap = computed(() => new Map(this.fields().map((f) => [f.id, f])));
    protected readonly numbers = computed(() => numberRules(this.value()));
    protected readonly output = computed(() => {
        const format = this.format();
        return format && this.labels().output
            ? formatFilter(this.value(), this.fields(), format, this.dialect())
            : "";
    });

    // ---- FilterHost ----
    override isReadonly(): boolean {
        return this.readonly();
    }
    override maxDepthValue(): number {
        return this.maxDepth();
    }
    override fieldOf(id: string): FilterField | undefined {
        return this.fieldMap().get(id);
    }
    override ruleNumber(id: string): number {
        return this.numbers().get(id) ?? 0;
    }

    private announce(message: string | undefined): void {
        if (message) this.status.set(message);
    }

    private focusLater(selector: string): void {
        afterNextRender(
            () => this.rootRef().nativeElement.querySelector<HTMLElement>(selector)?.focus(),
            { injector: this.injector },
        );
    }

    override setRule(id: string, change: (rule: FilterRule) => FilterRule): void {
        if (this.readonly()) return;
        this.value.set(
            updateNode(this.value(), id, (node) => (node.type === "rule" ? change(node) : node)),
        );
    }
    override setGroup(id: string, change: (group: FilterGroup) => FilterGroup): void {
        if (this.readonly()) return;
        this.value.set(
            updateNode(this.value(), id, (node) => (node.type === "group" ? change(node) : node)),
        );
    }
    override addRule(groupId: string): void {
        if (this.readonly() || this.fields().length === 0) return;
        const rule = createRule(this.fields());
        const next = addNode(this.value(), groupId, rule);
        this.value.set(next);
        this.announce(this.labels().ruleAdded?.(numberRules(next).get(rule.id) ?? 0));
        this.focusLater(`[data-filter-field="${rule.id}"]`);
    }
    override addGroup(parentId: string, depth: number): void {
        if (this.readonly() || depth >= this.maxDepth()) return;
        const group = createGroup("and", this.fields().length ? [createRule(this.fields())] : []);
        this.value.set(addNode(this.value(), parentId, group));
        this.announce(this.labels().groupAdded?.(depth + 1));
        const first = group.children[0];
        if (first) this.focusLater(`[data-filter-field="${first.id}"]`);
    }
    override removeRule(rule: FilterRule, groupId: string): void {
        if (this.readonly()) return;
        const n = this.ruleNumber(rule.id);
        this.value.set(removeNode(this.value(), rule.id));
        this.announce(this.labels().ruleRemoved?.(n));
        this.focusLater(`[data-filter-add-rule="${groupId}"]`);
    }
    override removeGroup(group: FilterGroup, parentId: string, depth: number): void {
        if (this.readonly()) return;
        this.value.set(removeNode(this.value(), group.id));
        this.announce(this.labels().groupRemoved?.(depth));
        this.focusLater(`[data-filter-add-rule="${parentId}"]`);
    }
    // One level of undo for "remove all" (tasks.md P48-T11): the filter before it, kept while the filter still reads as the
    // emptied one. Every edit sets `value` itself, so the effect ends the undo at the first change, from here or the app.
    private readonly beforeClear = signal<{ before: FilterGroup; after: string } | null>(null);
    readonly canUndoClear = computed(
        () => !!this.labels().undoClearAll && !this.readonly() && this.beforeClear() !== null,
    );
    private readonly endUndoOnChange = effect(() => {
        const now = JSON.stringify(this.value());
        const kept = this.beforeClear();
        if (kept && kept.after !== now) this.beforeClear.set(null);
    });

    /** Remove every condition and group, then put focus on the filter's own "Add condition", since the button goes. */
    clearAll(): void {
        if (this.readonly()) return;
        const before = this.value();
        const rootId = before.id;
        const after = clearFilter(before);
        this.value.set(after);
        this.beforeClear.set({ before, after: JSON.stringify(after) });
        this.announce(this.labels().allRemoved);
        this.focusLater(`[data-filter-add-rule="${rootId}"]`);
    }

    /** Put back the filter "remove all" removed, then focus "remove all", which is back. */
    undoClearAll(): void {
        const kept = this.beforeClear();
        if (!this.canUndoClear() || !kept) return;
        this.beforeClear.set(null);
        this.value.set(kept.before);
        this.announce(this.labels().allRestored);
        this.focusLater(".filter-clear-all");
    }
}
