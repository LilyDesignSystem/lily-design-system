<script lang="ts">
import type { FilterField, FilterGroup, FilterOutputFormat, SqlDialect } from "./filter-model";
import type { FilterLabels } from "./filter-context";

export type { FilterLabels } from "./filter-context";

export type Props = {
    /** Accessible name of the whole filter. */
    label: string;
    /** What can be filtered on. */
    fields: FilterField[];
    labels: FilterLabels;
    /** Show the filter written out in this format under the builder. Needs `labels.output`. */
    format?: FilterOutputFormat;
    /** SQL dialect for `format="sql"`. Default `ansi`. */
    dialect?: SqlDialect;
    /** The deepest group nesting offered (1 = no nested groups). Default 3. */
    maxDepth?: number;
    /** Show the filter without letting it be edited. */
    readonly?: boolean;
};
</script>

<script setup lang="ts">
import { shallowRef, computed, nextTick, onBeforeUnmount, onMounted, provide, ref } from "vue";
import FilterGroupView from "./FilterGroupView.vue";
import { FILTER_CONTEXT } from "./filter-context";
import {
    EMPTY_FILTER,
    addNode,
    clearFilter,
    createGroup,
    createRule,
    formatFilter,
    removeNode,
    updateNode,
    type FilterRule,
} from "./filter-model";

const props = withDefaults(defineProps<Props>(), {
    format: undefined,
    dialect: "ansi",
    maxDepth: 3,
    readonly: false,
});

/** The filter. A v-model: bound by the parent with `v-model`, else kept locally. Every change is a new object, never a mutation. */
const value = defineModel<FilterGroup>({ default: () => EMPTY_FILTER() });

const emit = defineEmits<{ change: [group: FilterGroup] }>();

const status = ref("");
const rootEl = ref<HTMLDivElement | null>(null);

const fieldById = computed(() => new Map(props.fields.map((f) => [f.id, f])));
const output = computed(() =>
    props.format && props.labels.output
        ? formatFilter(value.value, props.fields, props.format, props.dialect)
        : "",
);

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
const ruleNumbers = computed(() => numberRules(value.value));

// One level of undo for "remove all" (tasks.md P48-T11): the filter before it, kept until the next edit (`commit` drops
// it). Vue proxies the filter, so both are kept as JSON: a different `value` from the consumer also ends the undo.
const beforeClear = shallowRef<{ before: string; after: string } | null>(null);
const canUndoClear = computed(
    () =>
        !!props.labels.undoClearAll &&
        !props.readonly &&
        beforeClear.value !== null &&
        beforeClear.value.after === JSON.stringify(value.value),
);

function commit(next: FilterGroup): void {
    beforeClear.value = null;
    value.value = next;
    emit("change", next);
}

// Form reset (tasks.md P10-T9): inside a <form>, a reset puts every editor field back to the value Vue rendered first
// (Vue writes `value` as an attribute too, so the browser's reset restores it) without telling this component, so the
// fields would show the initial filter while `value` keeps the user's edits. Restore the filter it started with, one
// tick later (after the browser has reset the DOM) and not when the reset was cancelled. Same as the Svelte reference.
const initialValue = value.value;
let resetForm: HTMLFormElement | null = null;
let resetTimer: ReturnType<typeof setTimeout> | undefined;
function onFormReset(event: Event): void {
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
        if (event.defaultPrevented) return;
        commit(initialValue);
    }, 0);
}
onMounted(() => {
    resetForm = rootEl.value?.closest("form") ?? null;
    resetForm?.addEventListener("reset", onFormReset);
});
onBeforeUnmount(() => {
    clearTimeout(resetTimer);
    resetForm?.removeEventListener("reset", onFormReset);
});

function announce(message: string | undefined): void {
    if (message) status.value = message;
}

async function focusSelector(selector: string): Promise<void> {
    await nextTick();
    rootEl.value?.querySelector<HTMLElement>(selector)?.focus();
}

/** Remove every condition and group, then put focus on the filter's own "Add condition", since the button goes. */
function clearAll(): void {
    if (props.readonly) return;
    const rootId = value.value.id;
    const before = JSON.stringify(value.value);
    const after = clearFilter(value.value);
    commit(after);
    beforeClear.value = { before, after: JSON.stringify(after) };
    announce(props.labels.allRemoved);
    void focusSelector(`[data-filter-add-rule="${rootId}"]`);
}

/** Put back the filter "remove all" removed, then focus "remove all", which is back. */
function undoClearAll(): void {
    const kept = beforeClear.value;
    if (!canUndoClear.value || !kept) return;
    commit(JSON.parse(kept.before) as FilterGroup);
    announce(props.labels.allRestored);
    void focusSelector(".filter-clear-all");
}

provide(FILTER_CONTEXT, {
    fields: () => props.fields,
    labels: () => props.labels,
    readonly: () => props.readonly,
    maxDepth: () => props.maxDepth,
    fieldById: () => fieldById.value,
    ruleNumbers: () => ruleNumbers.value,
    setRule(id, change) {
        if (props.readonly) return;
        commit(updateNode(value.value, id, (node) => (node.type === "rule" ? change(node) : node)));
    },
    setGroup(id, change) {
        if (props.readonly) return;
        commit(
            updateNode(value.value, id, (node) => (node.type === "group" ? change(node) : node)),
        );
    },
    addRule(groupId) {
        if (props.readonly || props.fields.length === 0) return;
        const rule = createRule(props.fields);
        const next = addNode(value.value, groupId, rule);
        commit(next);
        announce(props.labels.ruleAdded?.(numberRules(next).get(rule.id) ?? 0));
        void focusSelector(`[data-filter-field="${rule.id}"]`);
    },
    addGroup(parentId, depth) {
        if (props.readonly || depth >= props.maxDepth) return;
        const group = createGroup("and", props.fields.length ? [createRule(props.fields)] : []);
        commit(addNode(value.value, parentId, group));
        announce(props.labels.groupAdded?.(depth + 1));
        const first = group.children[0];
        if (first) void focusSelector(`[data-filter-field="${first.id}"]`);
    },
    removeRule(rule: FilterRule, groupId: string) {
        if (props.readonly) return;
        const n = ruleNumbers.value.get(rule.id) ?? 0;
        commit(removeNode(value.value, rule.id));
        announce(props.labels.ruleRemoved?.(n));
        void focusSelector(`[data-filter-add-rule="${groupId}"]`);
    },
    removeGroup(group, parentId, depth) {
        if (props.readonly) return;
        commit(removeNode(value.value, group.id));
        announce(props.labels.groupRemoved?.(depth));
        void focusSelector(`[data-filter-add-rule="${parentId}"]`);
    },
});
</script>

<template>
    <div
        ref="rootEl"
        class="filter"
        role="group"
        :aria-label="label"
        :data-readonly="readonly ? '' : undefined"
    >
        <p
            v-if="labels.summary"
            class="filter-summary"
        >
            {{ labels.summary(ruleNumbers.size) }}
        </p>
        <button
            v-if="labels.clearAll && !readonly && (value.children.length > 0 || value.not)"
            type="button"
            class="filter-clear-all"
            @click="clearAll"
        >
            {{ labels.clearAll }}
        </button>
        <button
            v-else-if="canUndoClear"
            type="button"
            class="filter-undo-clear-all"
            @click="undoClearAll"
        >
            {{ labels.undoClearAll }}
        </button>
        <FilterGroupView
            :group="value"
            :depth="1"
            :parent-id="null"
        />
        <div
            v-if="format && labels.output"
            class="filter-output"
            role="group"
            :aria-label="labels.output"
            :data-format="format"
        >
            <pre class="filter-output-text">{{ output }}</pre>
        </div>
        <p
            class="filter-status"
            aria-live="polite"
        >
            {{ status }}
        </p>
    </div>
</template>
