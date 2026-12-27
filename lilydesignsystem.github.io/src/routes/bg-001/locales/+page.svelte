<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/locales/bg.html?raw';
  import LocaleList from '#lib/components/LocaleList.svelte';
</script>

<LocalizedPage {source} locale="bg-001" />

<LocaleList />
