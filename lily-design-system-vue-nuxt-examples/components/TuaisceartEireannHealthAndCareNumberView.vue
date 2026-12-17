<script setup lang="ts">
// TuaisceartEireannHealthAndCareNumberView component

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
    <!-- TuaisceartEireannHealthAndCareNumberView.vue -->
    <span class="tuaisceart-eireann-health-and-care-number-view"
        ><span
            v-if="label"
            class="screen-reader-span"
            >{{ `${label}\u00a0` }}</span
        >{{ value }}</span
    >
</template>
