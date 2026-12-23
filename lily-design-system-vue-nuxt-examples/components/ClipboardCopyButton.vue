<script setup lang="ts">
// ClipboardCopyButton component
//
// A headless button that copies specified text to the system clipboard
// using the Clipboard API. It tracks a `copied` state that automatically
// resets after `duration` (2 seconds) and exposes it via a `data-copied` attribute for
// CSS-based feedback. Commonly used for copy-to-clipboard buttons on code
// snippets, URLs, or shareable content.
//
// Props:
//   className — string, optional. CSS class name.
//   text — string, required unless copy is given. The text to copy to the clipboard.
//   copy — () => string | Promise<string>, default undefined. Returns the text at click time; wins over text.
//   fallback — HTMLElement, default undefined. Its text is selected when the copy fails.
//   duration — number, default 2000. Milliseconds data-copied stays "true".
//   label — string, required. Accessible label for the copy button via aria-label.
//   onSuccess — () => void, default undefined. Callback invoked after a successful copy.
//   onerror — (error: unknown) => void, default undefined. Callback invoked if the copy fails.
//   default slot. Optional custom button content.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <ClipboardCopyButton text="https://example.com" label="Copy link" />
//
// Examples:
//   <!-- Copy button with custom content and success callback -->
//   <ClipboardCopyButton :text="code" label="Copy code" @success="handleCopied">
//     Copy to clipboard
//   </ClipboardCopyButton>
//
// Keyboard:
//   - Enter: Activate the copy button (native button behavior)
//   - Space: Activate the copy button (native button behavior)
//
// Accessibility:
//   - Implicit button role from the <button> element
//   - aria-label describes the copy action for screen readers
//   - data-copied attribute reflects "true" or "false" for CSS-based visual feedback
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - Button content is provided through the default slot
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - The copied state auto-resets after `duration` (2 seconds) via setTimeout
//   - Consumer can use [data-copied="true"] CSS selector for feedback styling
//
// References:
//   - Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText

import { onBeforeUnmount, ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";
import { createClipboardCopy } from "./clipboard-copy";
import { selectText } from "./select-text";

const props = withDefaults(
    defineProps<{
        /** The text to copy to the clipboard; required unless `copy` is given */
        text?: string;
        /** Returns the text to copy at click time, after any work it needs (wins over `text`; tasks.md P85-T9) */
        copy?: () => string | Promise<string>;
        /** An element whose text is selected for a manual copy when the copy fails */
        fallback?: HTMLElement | null;
        /** Milliseconds `data-copied` stays "true" after a copy (default 2000) */
        duration?: number;
        /** Accessible label for the copy button */
        label: string;
        /** Callback after successful copy */
        onSuccess?: () => void;
        /** Callback on copy failure */
        onError?: (error: unknown) => void;
    }>(),
    {
        text: undefined,
        copy: undefined,
        fallback: undefined,
        duration: 2000,
        onSuccess: undefined,
        onError: undefined,
    },
);

warnMissingName(
    "ClipboardCopyButton",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const copied = ref(false);
const clipboard = createClipboardCopy((value) => {
    copied.value = value;
});
const emit = defineEmits<{ click: [event: MouseEvent] }>();
onBeforeUnmount(clipboard.cancel);

function handleClick(event: MouseEvent) {
    if ((event.currentTarget as HTMLButtonElement).matches(':disabled, [aria-disabled="true"]')) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    emit("click", event);
    if (event.defaultPrevented) return;
    return clipboard.copy({
        source: () => (props.copy ? props.copy() : props.text),
        duration: props.duration,
        success: props.onSuccess,
        failure: props.onError,
        fallback: () => {
            if (props.fallback) selectText(props.fallback);
        },
    });
}
</script>

<template>
    <!-- ClipboardCopyButton.vue -->
    <button
        class="clipboard-copy-button"
        type="button"
        :aria-label="label"
        :data-copied="copied"
        @click="handleClick"
    >
        <slot />
    </button>
</template>
