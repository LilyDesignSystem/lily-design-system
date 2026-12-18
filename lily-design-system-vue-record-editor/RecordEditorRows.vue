<script setup lang="ts" generic="K extends string">
// RecordEditorRows — each field with its label, hint and error, and a group with its parts. Internal to RecordEditorFields.
import {
    chosenOptions,
    isRequired,
    itemsOf,
    valueOf,
    valueText,
    type RecordField,
} from "./record-draft";
import RecordEditorControl from "./RecordEditorControl.vue";
import type { RecordEditorFieldSlots, RecordEditorView } from "./record-editor-view";

const props = defineProps<{ rows: readonly RecordField<K>[]; view: RecordEditorView<K> }>();
defineSlots<RecordEditorFieldSlots<K>>();

const drawn = (field: RecordField<K>) => field.kind === "custom" || field.kind === "list";

function toggle(field: RecordField<K>, item: string, checked: boolean) {
    const items = new Set(itemsOf(props.view.snap.draft[field.key]));
    if (checked) items.add(item);
    else items.delete(item);
    // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
    const order = (field.options ?? []).map((option) => option.value);
    props.view.draft.change(
        field.key,
        valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
    );
}
</script>

<!-- RecordEditorRows.vue -->
<template>
    <template
        v-for="field in rows"
        :key="field.key"
    >
        <fieldset
            v-if="field.kind === 'group'"
            class="field record-editor-field"
            :data-key="field.key"
            :data-kind="field.kind"
            :data-invalid="view.snap.errors[field.key] ? '' : undefined"
            :data-required="isRequired(field, view.readOnly) ? 'true' : undefined"
            :data-read-only="field.readOnly ? '' : undefined"
            :aria-describedby="field.hint ? `${view.idOf(field.key)}-hint` : undefined"
        >
            <legend class="field-label record-editor-label">
                {{ field.label
                }}<template v-if="view.mark(field)"
                    >{{ " "
                    }}<span :class="view.mark(field)!.className">{{
                        view.mark(field)!.text
                    }}</span></template
                >
            </legend>
            <p
                v-if="field.hint"
                class="field-description record-editor-hint"
                :id="`${view.idOf(field.key)}-hint`"
            >
                {{ field.hint }}
            </p>
            <p
                v-if="view.snap.errors[field.key]"
                class="field-error record-editor-error"
                :id="`${view.idOf(field.key)}-error`"
            >
                <template v-if="view.errorPrefix"
                    ><span class="field-error-prefix record-editor-error-prefix">{{
                        view.errorPrefix
                    }}</span
                    >{{ " " }}</template
                >{{ view.snap.errors[field.key] }}
            </p>
            <RecordEditorRows
                :rows="view.parts(field)"
                :view="view"
            >
                <template
                    v-if="$slots.custom"
                    #custom="bound"
                    ><slot
                        name="custom"
                        v-bind="bound"
                /></template>
                <template
                    v-if="$slots.adjacent"
                    #adjacent="bound"
                    ><slot
                        name="adjacent"
                        v-bind="bound"
                /></template>
                <template
                    v-if="$slots.counter"
                    #counter="bound"
                    ><slot
                        name="counter"
                        v-bind="bound"
                /></template>
            </RecordEditorRows>
        </fieldset>
        <!-- This person may see the value but not change it: text, with no control. -->
        <div
            v-else-if="view.readOnly || field.readOnly"
            class="field record-editor-field"
            :data-key="field.key"
            :data-kind="field.kind"
            :data-read-only="field.readOnly ? '' : undefined"
        >
            <slot
                v-if="drawn(field)"
                name="custom"
                v-bind="view.customField(field)"
            />
            <template v-else>
                <span
                    class="field-label record-editor-label"
                    :id="`${view.idOf(field.key)}-label`"
                    >{{ field.label }}</span
                >
                <ul
                    v-if="field.kind === 'set'"
                    class="record-editor-value"
                    :id="view.idOf(field.key)"
                    :aria-labelledby="`${view.idOf(field.key)}-label`"
                >
                    <li
                        v-for="option in chosenOptions(field, view.snap.draft[field.key])"
                        :key="option.value"
                        :lang="option.lang"
                    >
                        {{ option.label }}
                    </li>
                </ul>
                <span
                    v-else
                    class="record-editor-value"
                    :id="view.idOf(field.key)"
                    :aria-labelledby="`${view.idOf(field.key)}-label ${view.idOf(field.key)}`"
                    >{{ valueText(field, view.snap.draft[field.key]) }}</span
                >
                <p
                    v-if="field.hint"
                    class="field-description record-editor-hint"
                    :id="`${view.idOf(field.key)}-hint`"
                >
                    {{ field.hint }}
                </p>
            </template>
        </div>
        <fieldset
            v-else-if="field.kind === 'set'"
            class="field record-editor-field"
            :data-key="field.key"
            :data-kind="field.kind"
            :data-invalid="view.snap.errors[field.key] ? '' : undefined"
            :data-required="isRequired(field, view.readOnly) ? 'true' : undefined"
            :aria-describedby="view.describedBy(field)"
        >
            <legend class="field-label record-editor-label">
                {{ field.label
                }}<template v-if="view.mark(field)"
                    >{{ " "
                    }}<span :class="view.mark(field)!.className">{{
                        view.mark(field)!.text
                    }}</span></template
                >
            </legend>
            <p
                v-if="field.hint"
                class="field-description record-editor-hint"
                :id="`${view.idOf(field.key)}-hint`"
            >
                {{ field.hint }}
            </p>
            <p
                v-if="view.snap.errors[field.key]"
                class="field-error record-editor-error"
                :id="`${view.idOf(field.key)}-error`"
            >
                <template v-if="view.errorPrefix"
                    ><span class="field-error-prefix record-editor-error-prefix">{{
                        view.errorPrefix
                    }}</span
                    >{{ " " }}</template
                >{{ view.snap.errors[field.key] }}
            </p>
            <label
                v-for="(option, index) in field.options ?? []"
                :key="option.value"
                class="record-editor-option"
                :lang="option.lang"
            >
                <input
                    type="checkbox"
                    :id="index === 0 ? view.idOf(field.key) : undefined"
                    :value="option.value"
                    :checked="itemsOf(view.snap.draft[field.key]).includes(option.value)"
                    :disabled="option.disabled"
                    @change="
                        toggle(field, option.value, ($event.target as HTMLInputElement).checked)
                    "
                />
                {{ option.label }}
            </label>
            <slot
                name="adjacent"
                v-bind="view.customField(field)"
            />
        </fieldset>
        <div
            v-else-if="field.kind === 'fixed'"
            class="field record-editor-field"
            :data-key="field.key"
            :data-kind="field.kind"
        >
            <span
                class="field-label record-editor-label"
                :id="`${view.idOf(field.key)}-label`"
                >{{ field.label }}</span
            >
            <span
                class="record-editor-fixed"
                :id="view.idOf(field.key)"
                :aria-labelledby="`${view.idOf(field.key)}-label ${view.idOf(field.key)}`"
                >{{ view.snap.draft[field.key] }}</span
            >
            <p
                v-if="field.hint"
                class="field-description record-editor-hint"
                :id="`${view.idOf(field.key)}-hint`"
            >
                {{ field.hint }}
            </p>
        </div>
        <div
            v-else
            class="field record-editor-field"
            :data-key="field.key"
            :data-kind="field.kind"
            :data-invalid="view.snap.errors[field.key] ? '' : undefined"
            :data-required="isRequired(field, view.readOnly) ? 'true' : undefined"
        >
            <template v-if="field.ownLabel">
                <RecordEditorControl
                    :field="field"
                    :view="view"
                    ><template
                        v-if="$slots.custom"
                        #custom="bound"
                        ><slot
                            name="custom"
                            v-bind="bound" /></template
                ></RecordEditorControl>
                <slot
                    name="adjacent"
                    v-bind="view.customField(field)"
                />
            </template>
            <template v-else>
                <label
                    v-if="field.kind === 'checkbox'"
                    class="record-editor-option"
                >
                    <RecordEditorControl
                        :field="field"
                        :view="view"
                    />
                    {{ field.label
                    }}<template v-if="view.mark(field)"
                        >{{ " "
                        }}<span :class="view.mark(field)!.className">{{
                            view.mark(field)!.text
                        }}</span></template
                    >
                </label>
                <label
                    v-else
                    class="field-label record-editor-label"
                    :for="view.idOf(field.key)"
                    >{{ field.label
                    }}<template v-if="view.mark(field)"
                        >{{ " "
                        }}<span :class="view.mark(field)!.className">{{
                            view.mark(field)!.text
                        }}</span></template
                    ></label
                >
                <p
                    v-if="field.hint"
                    class="field-description record-editor-hint"
                    :id="`${view.idOf(field.key)}-hint`"
                >
                    {{ field.hint }}
                </p>
                <p
                    v-if="view.snap.errors[field.key]"
                    class="field-error record-editor-error"
                    :id="`${view.idOf(field.key)}-error`"
                >
                    <template v-if="view.errorPrefix"
                        ><span class="field-error-prefix record-editor-error-prefix">{{
                            view.errorPrefix
                        }}</span
                        >{{ " " }}</template
                    >{{ view.snap.errors[field.key] }}
                </p>
                <div
                    v-if="$slots.adjacent"
                    class="record-editor-control-row"
                >
                    <RecordEditorControl
                        v-if="field.kind !== 'checkbox'"
                        :field="field"
                        :view="view"
                        ><template
                            v-if="$slots.custom"
                            #custom="bound"
                            ><slot
                                name="custom"
                                v-bind="bound" /></template
                    ></RecordEditorControl>
                    <slot
                        name="adjacent"
                        v-bind="view.customField(field)"
                    />
                </div>
                <RecordEditorControl
                    v-else-if="field.kind !== 'checkbox'"
                    :field="field"
                    :view="view"
                    ><template
                        v-if="$slots.custom"
                        #custom="bound"
                        ><slot
                            name="custom"
                            v-bind="bound" /></template
                ></RecordEditorControl>
                <div
                    v-if="field.characterCount"
                    class="record-editor-counter"
                    :id="`${view.idOf(field.key)}-counter`"
                >
                    <slot
                        name="counter"
                        v-bind="view.counter(field)"
                    />
                </div>
            </template>
        </div>
    </template>
</template>
