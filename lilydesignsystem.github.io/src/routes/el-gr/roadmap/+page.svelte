<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/roadmap/el.html?raw';

  let { data } = $props();
</script>

<LocalizedPage {source} locale="el-gr" />

<section class="prose doc-render">
  {@html data.html}
</section>
