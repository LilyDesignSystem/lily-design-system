<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/hi.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="hi-in" />

<section class="prose doc-render">
  {@html data.html}
</section>
