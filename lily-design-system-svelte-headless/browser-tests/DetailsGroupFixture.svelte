<script lang="ts">
    // A named disclosure group of two, the first open (tasks.md P72-T2).
    import Details from "../components/Details/Details.svelte";
</script>

<Details
    name="chapters"
    summary="Chapter one"
    open
>
    <p id="one">Allergies: penicillin</p>
</Details>
<Details
    name="chapters"
    summary="Chapter two"
>
    <p id="two">Medicines: none</p>
</Details>
