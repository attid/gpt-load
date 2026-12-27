<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AppColumnPicker, {
  type ColumnPickerColumn,
  type ColumnPickerLabels,
} from '@modern/components/ui/AppColumnPicker.vue'
import type { LogColumn, LogColumnId } from './log-columns'

const props = defineProps<{ columns: readonly LogColumn[]; selected: readonly LogColumnId[] }>()
defineEmits<{ toggle: [id: LogColumnId, checked: boolean]; reset: []; all: [] }>()
const { t, n } = useI18n()
const sections = [
  'request',
  'models',
  'routing',
  'result',
  'performance',
  'tokens',
  'billing',
] as const
const options = computed<ColumnPickerColumn<LogColumnId>[]>(() =>
  sections.flatMap((id) =>
    props.columns
      .filter((column) => column.section === id)
      .map((column) => ({
        id: column.id,
        label: t('logs.columns.' + column.id),
        group: t('logs.sections.' + id),
      })),
  ),
)
const labels = computed<ColumnPickerLabels>(() => ({
  title: t('logs.columnSettings'),
  count: t('logs.columnCount', { count: n(props.selected.length) }),
  search: t('logs.searchColumns'),
  showAll: t('logs.showAllColumns'),
  reset: t('logs.defaultColumns'),
}))
</script>

<template>
  <AppColumnPicker
    :columns="options"
    :selected="selected"
    :labels="labels"
    searchable
    @toggle="(id, checked) => $emit('toggle', id, checked)"
    @reset="$emit('reset')"
    @all="$emit('all')"
  />
</template>
