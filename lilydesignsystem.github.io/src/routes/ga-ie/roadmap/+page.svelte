<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/ga.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="ga-ie" />

<section class="prose doc-render">
  {@html data.html}
</section>
