<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/pt.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="pt-pt" />

<section class="prose doc-render">
  {@html data.html}
</section>
