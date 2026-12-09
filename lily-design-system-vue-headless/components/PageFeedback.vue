<script setup lang="ts">
// PageFeedback component (Vue)
//
// a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up. Answering sets answer, reports it, hides the question and shows and focuses the matching response. It
// sends nothing. See components/page-feedback/AGENTS.md.

import { nextTick, ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

export type PageFeedbackAnswer = "yes" | "no";

defineOptions({ inheritAttrs: false });

const props = defineProps<{
    /** The region's name. */
    label: string;
    /** The yes button's text. */
    yesLabel: string;
    /** The no button's text. */
    noLabel: string;
}>();
/** The answer given (v-model:answer). */
const answer = defineModel<PageFeedbackAnswer | undefined>("answer", { default: undefined });
const emit = defineEmits<{ (event: "answer", value: PageFeedbackAnswer): void }>();

warnMissingName(
    "PageFeedback",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const yesEl = ref<HTMLDivElement | null>(null);
const noEl = ref<HTMLDivElement | null>(null);

async function choose(next: PageFeedbackAnswer): Promise<void> {
    answer.value = next;
    emit("answer", next);
    await nextTick();
    (next === "yes" ? yesEl.value : noEl.value)?.focus();
}
</script>

<template>
    <!-- PageFeedback.vue -->
    <section
        class="page-feedback"
        :aria-label="props.label"
        :data-answer="answer"
        v-bind="$attrs"
    >
        <div
            class="page-feedback-question"
            :hidden="answer !== undefined"
        >
            <slot />
            <div class="page-feedback-actions">
                <button
                    type="button"
                    class="page-feedback-yes"
                    @click="choose('yes')"
                >
                    {{ props.yesLabel }}
                </button>
                <button
                    type="button"
                    class="page-feedback-no"
                    @click="choose('no')"
                >
                    {{ props.noLabel }}
                </button>
            </div>
        </div>
        <div
            ref="yesEl"
            class="page-feedback-yes-response"
            tabindex="-1"
            :hidden="answer !== 'yes'"
        >
            <slot name="yesResponse" />
        </div>
        <div
            ref="noEl"
            class="page-feedback-no-response"
            tabindex="-1"
            :hidden="answer !== 'no'"
        >
            <slot name="noResponse" />
        </div>
    </section>
</template>
