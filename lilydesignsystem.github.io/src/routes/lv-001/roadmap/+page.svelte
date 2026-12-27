<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/lv.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="lv-001" />

<section class="prose doc-render">
  {@html data.html}
</section>
