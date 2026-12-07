import { getByPath } from './objectPath'

/**
 * Pure helpers behind the config-driven CRUD renderer (`ResourceCrudPage.vue`).
 * Extracted from the component so they can be reused (e.g. by bespoke pages) and
 * unit-tested in isolation — they hold the engine's path/message interpolation,
 * row-identity, and optimistic-update logic, with no Vue/reactivity dependency.
 */

/** Default primary-key candidates tried, in order, to identify a row. */
export const DEFAULT_ROW_ID_KEYS: readonly string[] = [
  'id',
  'booking_id',
  'membership_plan_id',
  'trainer_id',
  'discipline_id',
]

/** Replace `{token}` placeholders in a URL path template with encoded row values. */
export const resolvePathPlaceholders = (
  template: string,
  row: Record<string, unknown>,
): string =>
  template.replace(/\{([^}]+)\}/g, (_, rawKey: string) => {
    const value = row[rawKey.trim()]
    return encodeURIComponent(String(value ?? ''))
  })

/**
 * Replace `{token}` placeholders in a message template. Each token is resolved
 * from form values → row → extra context (dotted paths supported); the first
 * non-empty source wins, and an unresolved token collapses to an empty string.
 */
export const interpolateMessageTemplate = (
  template: string,
  row: Record<string, unknown>,
  values: Record<string, string | number>,
  extraContext: Record<string, unknown> = {},
): string =>
  template.replace(/\{([^}]+)\}/g, (_, rawToken: string) => {
    const token = rawToken.trim()
    const sources: Array<Record<string, unknown>> = [
      values as Record<string, unknown>,
      row,
      extraContext,
    ]
    for (const source of sources) {
      const resolved = getByPath(source, token)
      if (resolved !== undefined && resolved !== null && String(resolved).trim().length > 0) {
        return String(resolved)
      }
    }
    return ''
  })

/**
 * Stable per-row identity marker (`"key:value"`) from the first present id key,
 * or `''` when none match. Used to locate a row for optimistic updates.
 */
export const identifyRow = (
  row: Record<string, unknown>,
  idKeys: readonly string[] = DEFAULT_ROW_ID_KEYS,
): string => {
  for (const key of idKeys) {
    const value = row[key]
    if (value !== undefined && value !== null && String(value) !== '') {
      return `${key}:${String(value)}`
    }
  }
  return ''
}

/** Normalize a row value into a form-field initial value. */
export const toFieldInitialValue = (value: unknown): string | number => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(', ')
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false'
  }
  if (typeof value === 'number') {
    return value
  }
  return String(value ?? '')
}

/**
 * Compute the optimistically-updated row list for a mutation, or `null` when no
 * optimistic update applies (a `POST`/create, or an unidentifiable row — the
 * caller should then skip the in-flight update and just await the refetch).
 *
 * `DELETE` removes the matching row; `PATCH`/`PUT` merge the payload into it
 * (plus `is_read: true` for the `mark_read` action). The input list is never
 * mutated — a new array is returned.
 */
export const computeOptimisticRows = (
  rows: Array<Record<string, unknown>>,
  actionKey: string,
  method: string,
  row: Record<string, unknown>,
  payload: Record<string, unknown>,
  idKeys: readonly string[] = DEFAULT_ROW_ID_KEYS,
): Array<Record<string, unknown>> | null => {
  if (method === 'POST') {
    return null
  }

  const marker = identifyRow(row, idKeys)
  if (!marker) {
    return null
  }

  if (method === 'DELETE') {
    return rows.filter((item) => identifyRow(item, idKeys) !== marker)
  }

  const patch: Record<string, unknown> = actionKey === 'mark_read'
    ? { ...payload, is_read: true }
    : { ...payload }

  return rows.map((item) => (
    identifyRow(item, idKeys) !== marker ? item : { ...item, ...patch }
  ))
}
