<script setup lang="ts">
// ArgentinaCodigoUnicoDeIdentificacionLaboralView component
//
// A headless display for Argentina's Codigo Unico de Identificacion Laboral (CUIL).
// Format: Displayed as XX-NNNNNNNN-X: a 2-digit prefix, the 8-digit DNI number, and a Modulus-11 check digit.
//
// References:
//   - https://en.wikipedia.org/wiki/C%C3%B3digo_%C3%9Anico_de_Identificaci%C3%B3n_Laboral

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
    <!-- ArgentinaCodigoUnicoDeIdentificacionLaboralView.vue -->
    <span class="argentina-codigo-unico-de-identificacion-laboral-view"
        ><span
            v-if="label"
            class="screen-reader-span"
            >{{ `${label}\u00a0` }}</span
        >{{ value }}</span
    >
</template>
