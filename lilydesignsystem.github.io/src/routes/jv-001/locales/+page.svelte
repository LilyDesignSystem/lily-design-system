<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/locales/jv.html?raw';
  import LocaleList from '#lib/components/LocaleList.svelte';
</script>

<LocalizedPage {source} locale="jv-001" />

<LocaleList />
