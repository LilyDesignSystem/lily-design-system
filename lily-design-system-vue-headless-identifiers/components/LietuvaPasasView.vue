<script setup lang="ts">
// LietuvaPasasView component
//
// A headless display for Lithuania's Pasas.
// Format: 8-digit passport or identity card number.
//
// References:
//   - https://en.wikipedia.org/wiki/Lithuanian_passport

withDefaults(
    defineProps<{
        label?: string;
        value?: string;
    }>(),
    {
        value: "",
    },
);
</script>

<template>
    <!-- LietuvaPasasView.vue -->
    <span class="lietuva-pasas-view"
        ><span
            v-if="label"
            class="screen-reader-span"
            >{{ `${label}\u00a0` }}</span
        >{{ value }}</span
    >
</template>
