<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/gd.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="gd-001" />

<section class="prose doc-render">
  {@html data.html}
</section>
