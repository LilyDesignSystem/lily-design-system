<script lang="ts">
    import type { Attachment } from "svelte/attachments";

    let { state, attachment }: { state: { shown: boolean }; attachment: Attachment } = $props();
</script>

{#if state.shown}
    <div {@attach attachment}></div>
{/if}
