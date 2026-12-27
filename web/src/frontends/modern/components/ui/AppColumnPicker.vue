<script setup lang="ts" generic="T extends string">
import { Columns3, Search, X } from '@lucide/vue'
import { PopoverClose, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppButton from './AppButton.vue'
import AppCheckbox from './AppCheckbox.vue'
import AppIcon from './AppIcon.vue'
import AppIconButton from './AppIconButton.vue'
import AppTextField from './AppTextField.vue'
import { overlaySideOffset } from './overlay'
import { matchesSearchOption } from './search-options'

export interface ColumnPickerColumn<T extends string = string> {
  id: T
  label: string
  // Translated heading; columns sharing it are listed under one section.
  group?: string
}
export interface ColumnPickerLabels {
  title: string
  count: string
  search: string
  showAll: string
  reset: string
}

const props = withDefaults(
  defineProps<{
    columns: readonly ColumnPickerColumn<T>[]
    selected: readonly T[]
    labels: ColumnPickerLabels
    searchable?: boolean
    minSelected?: number
  }>(),
  { searchable: false, minSelected: 1 },
)
defineEmits<{ toggle: [id: T, checked: boolean]; reset: []; all: [] }>()
const { t } = useI18n()
const open = ref(false)
const search = ref('')
// Sections follow the order in which their first column appears.
const sections = computed(() => {
  const groups = new Map<string, ColumnPickerColumn<T>[]>()
  for (const column of props.columns) {
    if (!matchesSearchOption({ value: column.id, label: column.label }, search.value)) continue
    const group = column.group ?? ''
    const list = groups.get(group)
    if (list) list.push(column)
    else groups.set(group, [column])
  }
  return [...groups].map(([group, columns]) => ({ group, columns }))
})
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <AppIconButton :icon="Columns3" :label="labels.title" :variant="open ? 'brand' : 'ghost'" />
    </PopoverTrigger>
    <PopoverPortal
      ><PopoverContent
        as-child
        align="end"
        :side-offset="overlaySideOffset"
        :collision-padding="16"
        :aria-label="labels.title"
      >
        <div class="modern-column-picker">
          <header class="modern-column-picker-heading">
            <strong>
              <AppIcon :icon="Columns3" size="sm" class="modern-column-picker-icon" />
              {{ labels.title }}
            </strong>
            <div class="modern-column-picker-heading-actions">
              <span>{{ labels.count }}</span>
              <PopoverClose as-child>
                <AppIconButton :icon="X" :label="t('ui.close')" size="xs" />
              </PopoverClose>
            </div>
          </header>
          <div class="modern-column-picker-content">
            <AppTextField
              v-if="searchable"
              v-model="search"
              :label="labels.search"
              label-hidden
              :placeholder="labels.search"
              :icon="Search"
              type="search"
              size="sm"
            />
            <div class="modern-column-picker-options">
              <section v-for="section in sections" :key="section.group">
                <h4 v-if="section.group">{{ section.group }}</h4>
                <div>
                  <AppCheckbox
                    v-for="column in section.columns"
                    :key="column.id"
                    :label="column.label"
                    :model-value="selected.includes(column.id)"
                    :disabled="selected.length <= minSelected && selected.includes(column.id)"
                    @update:model-value="$emit('toggle', column.id, $event)"
                  />
                </div>
              </section>
              <p v-if="!sections.length">{{ t('ui.select.empty') }}</p>
            </div>
          </div>
          <footer>
            <AppButton variant="ghost" size="xs" @click="$emit('all')">{{
              labels.showAll
            }}</AppButton><AppButton variant="brand" size="xs" @click="$emit('reset')">{{
              labels.reset
            }}</AppButton>
          </footer>
        </div>
      </PopoverContent></PopoverPortal
    >
  </PopoverRoot>
</template>

<style scoped>
.modern-column-picker {
  z-index: var(--modern-layer-menu);
  display: flex;
  flex-direction: column;
  width: min(420px, calc(100vw - var(--modern-space-8)));
  max-height: min(620px, calc(100dvh - var(--modern-space-8)), var(--reka-popper-available-height));
  border: var(--modern-line-width) solid
    color-mix(in srgb, var(--modern-accent) 18%, var(--modern-border));
  border-radius: var(--modern-radius-panel);
  background: var(--modern-surface);
  box-shadow: var(--modern-shadow-dialog);
  overflow: hidden;
}
.modern-column-picker-heading {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: var(--modern-space-2);
  border-bottom: var(--modern-line-width) solid
    color-mix(in srgb, var(--modern-accent) 10%, var(--modern-border));
  background: color-mix(in srgb, var(--modern-accent-soft) 65%, var(--modern-surface));
  padding: var(--modern-space-2) var(--modern-space-3);
  font-size: var(--modern-font-size-secondary);
}
.modern-column-picker-heading strong {
  display: inline-flex;
  align-items: center;
  gap: var(--modern-space-1-5);
}
.modern-column-picker-icon {
  color: var(--modern-accent);
}
.modern-column-picker-heading-actions {
  display: flex;
  align-items: center;
  gap: var(--modern-space-2);
}
.modern-column-picker-heading span {
  color: var(--modern-muted);
  font-size: var(--modern-font-size-small);
}
.modern-column-picker-content {
  display: flex;
  flex-direction: column;
  gap: var(--modern-space-3);
  min-height: 0;
  padding: var(--modern-space-3);
}
.modern-column-picker-content > :first-child {
  flex: none;
}
.modern-column-picker-options {
  display: grid;
  gap: var(--modern-space-4);
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-block: var(--modern-space-1);
}
.modern-column-picker-options h4 {
  margin-bottom: var(--modern-space-2);
  color: var(--modern-muted);
  font-size: var(--modern-font-size-small);
  font-weight: var(--modern-weight-medium);
}
.modern-column-picker-options section > div {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--modern-space-2);
}
.modern-column-picker footer {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  border-top: var(--modern-line-width) solid var(--modern-border);
  padding: var(--modern-space-2) var(--modern-space-3);
}
</style>
