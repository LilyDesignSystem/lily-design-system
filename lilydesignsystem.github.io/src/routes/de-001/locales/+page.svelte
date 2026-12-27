<script lang="ts">
  import LocalizedPage from '#lib/components/LocalizedPage.svelte';
  import source from '#lib/pages/locales/de.html?raw';
  import LocaleList from '#lib/components/LocaleList.svelte';
</script>

<LocalizedPage {source} locale="de-001" />

<LocaleList />
