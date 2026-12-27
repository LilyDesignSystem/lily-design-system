<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/examples/hi.html?raw';
</script>

<LocalizedPage {source} locale="hi-001" />
