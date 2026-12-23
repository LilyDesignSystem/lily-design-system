<script setup lang="ts">
// DecisionSupportCard: a clinical decision support card in the CDS Hooks shape (spec/healthcare-ui item 4). Not a live
// region: whether a critical card interrupts is the consumer's choice. Emits "suggestion" (id) and "dismiss" (reason).
// Props and rules: DecisionSupportCard.md.
import { cardName, cardIdentity, reasonChoices } from "./decision-card";
import { useFormResetOf } from "./form-reset";
import { computed, ref, watch } from "vue";

const props = withDefaults(
    defineProps<{
        /** Which card this is, for example the CDS Hooks uuid with the patient's id. A new one, or without one a new summary, indicator or source, clears the chosen reason. */
        cardId?: string;
        summary: string;
        indicator: "info" | "warning" | "critical";
        indicatorLabel: string;
        sourceLabel: string;
        sourceHref?: string;
        suggestions?: { id: string; label: string; isRecommended?: boolean }[];
        links?: { label: string; href: string }[];
        dismissLabel?: string;
        overrideReasons?: { code: string; display: string }[];
        overrideReasonLabel?: string;
        overrideReasonPlaceholder?: string;
        label?: string;
    }>(),
    {
        suggestions: () => [],
        links: () => [],
        overrideReasons: () => [],
        overrideReasonPlaceholder: "",
    },
);

const emit = defineEmits<{ suggestion: [id: string]; dismiss: [reason?: string] }>();

const reason = ref("");
const invalid = ref(false);
const select = ref<HTMLSelectElement | null>(null);

// A chosen reason belongs to one card, and to the reasons it offers.
const identity = computed(() =>
    props.dismissLabel && props.overrideReasons.length
        ? cardIdentity(props.cardId, props.summary, props.indicator, props.sourceLabel)
        : null,
);
const choices = computed(() => reasonChoices(props.overrideReasons));
const takeReset = useFormResetOf(select, () => {
    reason.value = "";
    invalid.value = false;
});
const offered = computed(() => choices.value.some((option) => option.code === reason.value));
watch(
    identity,
    () => {
        reason.value = "";
        invalid.value = false;
    },
    { flush: "sync" },
);
watch(
    offered,
    () => {
        if (!offered.value) reason.value = "";
    },
    { flush: "sync" },
);

function dismiss() {
    if (takeReset()) reason.value = "";
    if (
        props.overrideReasons.length > 0 &&
        (!offered.value || select.value?.value !== reason.value)
    ) {
        invalid.value = true;
        select.value?.focus();
        return;
    }
    invalid.value = false;
    emit("dismiss", offered.value ? reason.value : undefined);
}
</script>

<template>
    <!-- DecisionSupportCard.vue -->
    <div
        class="decision-support-card"
        role="group"
        :aria-label="cardName(label, summary)"
        :data-indicator="indicator"
    >
        <p class="decision-support-card-header">
            <span class="decision-support-card-indicator">{{ indicatorLabel }}</span>
            <span class="decision-support-card-summary">{{ summary }}</span>
        </p>
        <div
            v-if="$slots.default"
            class="decision-support-card-detail"
        >
            <slot />
        </div>
        <p class="decision-support-card-source">
            <a
                v-if="sourceHref"
                :href="sourceHref"
                >{{ sourceLabel }}</a
            ><template v-else>{{ sourceLabel }}</template>
        </p>
        <div
            v-if="suggestions.length > 0"
            class="decision-support-card-suggestions"
        >
            <button
                v-for="suggestion in suggestions"
                :key="suggestion.id"
                type="button"
                class="decision-support-card-suggestion"
                :data-recommended="suggestion.isRecommended ? 'true' : undefined"
                @click="emit('suggestion', suggestion.id)"
            >
                {{ suggestion.label }}
            </button>
        </div>
        <ul
            v-if="links.length > 0"
            class="decision-support-card-links"
        >
            <li
                v-for="link in links"
                :key="link.href"
            >
                <a :href="link.href">{{ link.label }}</a>
            </li>
        </ul>
        <form
            v-if="dismissLabel"
            class="decision-support-card-override"
            novalidate
            @submit.prevent="dismiss"
        >
            <label
                v-if="overrideReasons.length > 0"
                class="decision-support-card-override-label"
                >{{ overrideReasonLabel }}
                <select
                    ref="select"
                    v-model="reason"
                    class="decision-support-card-override-reason"
                    required
                    :aria-invalid="invalid ? 'true' : undefined"
                    @change="
                        takeReset();
                        invalid = false;
                    "
                >
                    <option value="">{{ overrideReasonPlaceholder }}</option>
                    <option
                        v-for="option in choices"
                        :key="option.code"
                        :value="option.code"
                    >
                        {{ option.display }}
                    </option>
                </select></label
            >
            <button
                type="submit"
                class="decision-support-card-dismiss"
            >
                {{ dismissLabel }}
            </button>
        </form>
    </div>
</template>
