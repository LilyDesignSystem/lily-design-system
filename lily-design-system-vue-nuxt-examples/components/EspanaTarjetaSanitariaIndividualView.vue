<script setup lang="ts">
// EspanaTarjetaSanitariaIndividualView component
//
// A headless display for a España TSI / CIP-SNS in read-only format.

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
    <!-- EspanaTarjetaSanitariaIndividualView.vue -->
    <span class="espana-tarjeta-sanitaria-individual-view"
        ><span
            v-if="label"
            class="screen-reader-span"
            >{{ `${label}\u00a0` }}</span
        >{{ value }}</span
    >
</template>
