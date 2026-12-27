<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/locales/bn.html?raw';
  import LocaleList from '#lib/components/LocaleList.svelte';
</script>

<LocalizedPage {source} locale="bn-001" />

<LocaleList />
