<script setup lang="ts">
// KyprosNationalPassportNumberView component
//
// A headless display for Kypros's National Passport Number.
// Format: passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).
//
// References:
//   - https://en.wikipedia.org/wiki/Cypriot_passport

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
    <!-- KyprosNationalPassportNumberView.vue -->
    <span class="kypros-national-passport-number-view"
        ><span
            v-if="label"
            class="screen-reader-span"
            >{{ `${label}\u00a0` }}</span
        >{{ value }}</span
    >
</template>
