<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/fi.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="fi-fi" />

<section class="prose doc-render">
  {@html data.html}
</section>
