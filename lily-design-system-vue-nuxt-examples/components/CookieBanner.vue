<script setup lang="ts">
// CookieBanner component (Vue)
//
// A labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons. A choice
// sets decision, reports it, hides the question and shows and focuses the matching confirmation. It stores nothing and
// sets no cookie. See components/cookie-banner/AGENTS.md.

import { nextTick, ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

export type CookieDecision = "accepted" | "rejected";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** The region's name. */
        label: string;
        /** The accept button's text. */
        acceptLabel: string;
        /** The reject button's text. */
        rejectLabel: string;
        /** After a choice, a button with this text hides the banner. */
        hideLabel?: string;
    }>(),
    { hideLabel: undefined },
);
/** The choice made in this banner (v-model:decision). */
const decision = defineModel<CookieDecision | undefined>("decision", { default: undefined });
/** The banner is hidden (v-model:hidden). */
const hidden = defineModel<boolean>("hidden", { default: false });
warnMissingName(
    "CookieBanner",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ (event: "decision", value: CookieDecision): void }>();

const acceptedEl = ref<HTMLDivElement | null>(null);
const rejectedEl = ref<HTMLDivElement | null>(null);

async function choose(next: CookieDecision): Promise<void> {
    decision.value = next;
    emit("decision", next);
    await nextTick();
    (next === "accepted" ? acceptedEl.value : rejectedEl.value)?.focus();
}
</script>

<template>
    <!-- CookieBanner.vue -->
    <section
        class="cookie-banner"
        :aria-label="props.label"
        :data-decision="decision"
        :hidden="hidden"
        v-bind="$attrs"
    >
        <div
            class="cookie-banner-question"
            :hidden="decision !== undefined"
        >
            <slot />
            <div class="cookie-banner-actions">
                <button
                    type="button"
                    class="cookie-banner-accept"
                    @click="choose('accepted')"
                >
                    {{ props.acceptLabel }}
                </button>
                <button
                    type="button"
                    class="cookie-banner-reject"
                    @click="choose('rejected')"
                >
                    {{ props.rejectLabel }}
                </button>
            </div>
        </div>
        <div
            ref="acceptedEl"
            class="cookie-banner-accepted"
            tabindex="-1"
            :hidden="decision !== 'accepted'"
        >
            <slot name="accepted" />
        </div>
        <div
            ref="rejectedEl"
            class="cookie-banner-rejected"
            tabindex="-1"
            :hidden="decision !== 'rejected'"
        >
            <slot name="rejected" />
        </div>
        <button
            v-if="props.hideLabel"
            type="button"
            class="cookie-banner-hide"
            :hidden="decision === undefined"
            @click="hidden = true"
        >
            {{ props.hideLabel }}
        </button>
    </section>
</template>
