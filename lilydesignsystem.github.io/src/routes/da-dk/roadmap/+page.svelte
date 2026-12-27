<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/da.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="da-dk" />

<section class="prose doc-render">
  {@html data.html}
</section>
