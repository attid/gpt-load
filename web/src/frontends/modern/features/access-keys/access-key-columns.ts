import { computed, ref, watch, type Ref } from 'vue'

// Name and actions are always shown; every other column can be hidden.
// The selection is kept in the browser, like the request log columns.
export const accessKeyColumnIds = [
  'key',
  'restrictions',
  'rpm',
  'state',
  'record',
  'expires',
  'last_request',
] as const
export type AccessKeyColumnId = (typeof accessKeyColumnIds)[number]
export interface AccessKeyColumn {
  id: AccessKeyColumnId
  track: string
  min: number
}

// Tracks and minimum widths keep the original fixed grid; when columns are
// hidden the grid is rebuilt from the remaining ones.
const definitions: readonly (readonly [AccessKeyColumnId, string, number])[] = [
  ['key', 'minmax(150px, 1.1fr)', 150],
  ['restrictions', 'minmax(380px, 2.4fr)', 380],
  ['rpm', '112px', 112],
  ['state', '96px', 96],
  ['record', '96px', 96],
  ['expires', '110px', 110],
  ['last_request', 'minmax(148px, 1fr)', 148],
]
export const accessKeyColumns: readonly AccessKeyColumn[] = definitions.map(([id, track, min]) => ({
  id,
  track,
  min,
}))
const nameColumn = { track: 'minmax(150px, 1.5fr)', min: 150 }
const actionsColumn = { track: '116px', min: 116 }
const storageKey = 'gpt-load.modern.access-keys.columns'

export function useAccessKeyColumns(isMobile: Ref<boolean>) {
  const failed = ref(false)
  let initial: readonly AccessKeyColumnId[] = accessKeyColumnIds
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(raw))
      initial = accessKeyColumns
        .filter((column) => raw.includes(column.id))
        .map((column) => column.id)
  } catch {
    /* Storage unavailable: keep the default columns. */
  }
  const selected = ref<AccessKeyColumnId[]>([...initial])
  watch(
    selected,
    (value) => {
      try {
        const raw = JSON.stringify(value)
        window.localStorage.setItem(storageKey, raw)
        failed.value = window.localStorage.getItem(storageKey) !== raw
      } catch {
        failed.value = true
      }
    },
    { deep: true },
  )
  // The mobile card list has no horizontal overflow, so it keeps every field.
  const shown = (id: AccessKeyColumnId): boolean => isMobile.value || selected.value.includes(id)
  const style = computed(() => {
    const columns = [
      nameColumn,
      ...accessKeyColumns.filter((column) => selected.value.includes(column.id)),
      actionsColumn,
    ]
    const min = columns.reduce((total, column) => total + column.min, 0)
    return {
      '--modern-access-columns': columns.map((column) => column.track).join(' '),
      '--modern-access-columns-min': `calc(${min}px + var(--modern-space-3) * ${columns.length - 1} + var(--modern-space-2) * 2)`,
    }
  })
  function toggle(id: AccessKeyColumnId, checked: boolean): void {
    selected.value = accessKeyColumns
      .filter((column) => (column.id === id ? checked : selected.value.includes(column.id)))
      .map((column) => column.id)
  }
  function showAll(): void {
    selected.value = [...accessKeyColumnIds]
  }
  return {
    available: accessKeyColumns,
    selected,
    shown,
    style,
    failed,
    toggle,
    reset: showAll,
    showAll,
  }
}
