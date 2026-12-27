<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/ko.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="ko-kr" />

<section class="prose doc-render">
  {@html data.html}
</section>
