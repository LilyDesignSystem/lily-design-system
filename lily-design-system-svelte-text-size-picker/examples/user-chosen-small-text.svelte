<!--
  Example 9 — User-chosen small text (tasks.md P96-T40).

  The author never sets text below 1rem; a person may choose smaller for
  themselves. TEXT_SIZE_STEPS offers the ten-step scale, down to
  "tiniest" (50% of the browser's size, 8px at 16px). The three steps
  after "smallest" are USER_CHOSEN_SIZES: the choice is kept (here in
  localStorage) and never the default, so a first visit starts at
  "normal". The names come from a label pack: textSizeLabels(pack) from
  @lilydesignsystem/svelte-locale-translations; English has all ten,
  other languages await drafts for the last three, so supply those here.

  Your stylesheet maps each step to a percentage of the browser's size,
  and keeps clinical values (<data>, <time>) at 0.75rem or more:

      :where(html[data-text-size="tiny"])    { font-size: 75%; }
      :where(html[data-text-size="tinier"])  { font-size: 62.5%; }
      :where(html[data-text-size="tiniest"]) { font-size: 50%; }
-->
<script lang="ts">
    import TextSizePicker, { TEXT_SIZE_STEPS } from "../TextSizePicker.svelte";

    // In an app: const sizeLabels = textSizeLabels(pack);
    const sizeLabels: Record<string, string> = {
        largest: "largest",
        larger: "larger",
        large: "large",
        normal: "normal",
        small: "small",
        smaller: "smaller",
        smallest: "smallest",
        tiny: "tiny",
        tinier: "tinier",
        tiniest: "tiniest",
    };
</script>

<TextSizePicker
    label="Text sizes"
    sizes={[...TEXT_SIZE_STEPS]}
    {sizeLabels}
    storageKey="text-size"
/>
