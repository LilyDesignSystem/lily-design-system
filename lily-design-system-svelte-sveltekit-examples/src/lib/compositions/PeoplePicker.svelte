<script
    lang="ts"
    module
>
    /** One person: an opaque id the caller stores, the name, and optional text that tells two people apart. */
    export type Person = { id: string; name: string; detail?: string };
</script>

<script lang="ts">
    // PeoplePicker: a composition, not a catalog component (tasks.md P96-T17, from the Roadmaps tracker's "Finding and
    // assigning records"). Field + Select for a short list, Field + Combobox for a long one.
    //
    // - The value is the person's opaque id, never the name, so two people with one name are two values.
    // - Each choice is named by the caller's optionLabel(person), which carries the distinguishing text, so a screen
    //   reader hears "Sam Jones, Cardiff" and "Sam Jones, Swansea", not "Sam Jones" twice.
    // - The error is the caller's: a failed assignment leaves the value as it was and the caller passes the message,
    //   which Field links to the control with aria-describedby and marks with aria-invalid.
    // - Eligibility, confirmation, permissions and what happens when people remove themselves stay with the app.
    import Field from "#lib/components/Field/Field.svelte";
    import Select from "#lib/components/Select/Select.svelte";
    import Combobox from "#lib/components/Combobox/Combobox.svelte";

    let {
        people,
        value = $bindable(""),
        label,
        description = undefined,
        error = undefined,
        errorPrefix = undefined,
        chooseText,
        optionLabel,
        longFrom = 12,
        resultsLabel = undefined,
        noResultsLabel = undefined,
        name = undefined,
    }: {
        people: Person[];
        /** The chosen person's id, or "" for nobody. Bindable. */
        value?: string;
        /** The field's visible label. */
        label: string;
        /** Hint text under the label. */
        description?: string;
        /** The caller's error message, such as a failed assignment. */
        error?: string;
        /** Words read before the error, such as "Error:". */
        errorPrefix?: string;
        /** The select's first, empty choice ("Choose a person"). */
        chooseText: string;
        /** The words for one person, with the text that tells them apart, in the caller's language and punctuation. */
        optionLabel: (person: Person) => string;
        /** From this many people the field is a combobox to type in; a shorter list is a native select. */
        longFrom?: number;
        /** The combobox's match count in the caller's words. */
        resultsLabel?: (count: number) => string;
        /** The combobox's words when nobody matches. */
        noResultsLabel?: string;
        /** A form field name for the id (a hidden input in the combobox). */
        name?: string;
    } = $props();

    const uid = $props.id();
    const inputId = `people-picker-${uid}`;
    const long = $derived(people.length >= longFrom);
    const chosen = $derived(people.find((person) => person.id === value));

    // The combobox's text: the chosen person's words, or what is being typed.
    let text = $state("");
    let open = $state(false);
    $effect.pre(() => {
        // Follow a value set from outside (or a switch from the select), but not the caller's own typing.
        if (chosen && !open) text = optionLabel(chosen);
    });
    const typed = $derived(text.trim().toLocaleLowerCase());
    const shown = $derived(
        typed && !(chosen && text === optionLabel(chosen))
            ? people.filter((person) => optionLabel(person).toLocaleLowerCase().includes(typed))
            : people,
    );

    function choose(id: string) {
        value = id;
        const person = people.find((p) => p.id === id);
        // The combobox writes the option's data-value (the id) into the field; show the person's words instead.
        if (person) text = optionLabel(person);
    }

    function oninput() {
        // Typing over a chosen person's words means they are no longer the choice.
        if (chosen && text !== optionLabel(chosen)) value = "";
    }
</script>

<Field
    {label}
    {description}
    {error}
    {errorPrefix}
    {inputId}
    class="people-picker"
    data-mode={long ? "combobox" : "select"}
>
    {#snippet children({ id, describedBy, invalid })}
        {#if long}
            <Combobox
                inputId={id}
                bind:value={text}
                bind:open
                {describedBy}
                {invalid}
                onSelect={choose}
                {oninput}
                resultCount={shown.length}
                {resultsLabel}
                {noResultsLabel}
            >
                {#each shown as person (person.id)}
                    <div
                        role="option"
                        data-value={person.id}
                        aria-selected={person.id === value}
                    >
                        {optionLabel(person)}
                    </div>
                {/each}
            </Combobox>
            {#if name}
                <input
                    type="hidden"
                    {name}
                    {value}
                />
            {/if}
        {:else}
            <Select
                {id}
                bind:value
                {name}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
            >
                <option value="">{chooseText}</option>
                {#each people as person (person.id)}
                    <option value={person.id}>{optionLabel(person)}</option>
                {/each}
            </Select>
        {/if}
    {/snippet}
</Field>
