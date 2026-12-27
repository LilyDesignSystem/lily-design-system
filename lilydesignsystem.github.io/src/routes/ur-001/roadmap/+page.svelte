<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/ur.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="ur-001" />

<section class="prose doc-render">
  {@html data.html}
</section>
