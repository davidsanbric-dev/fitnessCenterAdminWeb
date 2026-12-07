import { describe, expect, it } from 'vitest'

import {
  computeOptimisticRows,
  identifyRow,
  interpolateMessageTemplate,
  resolvePathPlaceholders,
  toFieldInitialValue,
} from '~/utils/crudEngine'

describe('resolvePathPlaceholders', () => {
  it('substitutes and URI-encodes row values into path tokens', () => {
    const path = resolvePathPlaceholders('/admin/bookings/{booking_id}/status', {
      booking_id: 'abc 123',
    })
    expect(path).toBe('/admin/bookings/abc%20123/status')
  })

  it('renders missing values as empty strings', () => {
    expect(resolvePathPlaceholders('/x/{missing}', {})).toBe('/x/')
  })
})

describe('interpolateMessageTemplate', () => {
  const row = { member: { full_name: 'Ada' }, booking_id: '7' }

  it('prefers form values over row, supports dotted paths, and falls back to extra context', () => {
    const msg = interpolateMessageTemplate(
      'Booking {booking_id} for {member.full_name}: {error_message}',
      row,
      { booking_id: '7' },
      { error_message: 'boom' },
    )
    expect(msg).toBe('Booking 7 for Ada: boom')
  })

  it('collapses unresolved tokens to empty strings', () => {
    expect(interpolateMessageTemplate('{nope}', row, {})).toBe('')
  })
})

describe('identifyRow', () => {
  it('uses the first present default id key', () => {
    expect(identifyRow({ booking_id: '7' })).toBe('booking_id:7')
  })

  it('honors a custom idKeys list', () => {
    expect(identifyRow({ slot_id: '9' }, ['slot_id'])).toBe('slot_id:9')
  })

  it('returns empty when no id key matches', () => {
    expect(identifyRow({ slot_id: '9' })).toBe('')
  })
})

describe('toFieldInitialValue', () => {
  it('joins arrays, stringifies booleans, preserves numbers, and guards null', () => {
    expect(toFieldInitialValue(['a', 'b'])).toBe('a, b')
    expect(toFieldInitialValue(true)).toBe('true')
    expect(toFieldInitialValue(3)).toBe(3)
    expect(toFieldInitialValue(null)).toBe('')
  })
})

describe('computeOptimisticRows', () => {
  const rows = [
    { booking_id: '1', booking_status: 'PENDING' },
    { booking_id: '2', booking_status: 'PENDING' },
  ]

  it('returns null for POST (create) — nothing to optimistically change', () => {
    expect(computeOptimisticRows(rows, 'create', 'POST', {}, {})).toBeNull()
  })

  it('returns null when the row cannot be identified', () => {
    expect(computeOptimisticRows(rows, 'x', 'PATCH', { nope: 1 }, {})).toBeNull()
  })

  it('merges the payload into the matching row for PATCH without mutating input', () => {
    const result = computeOptimisticRows(
      rows,
      'update_status',
      'PATCH',
      { booking_id: '1' },
      { booking_status: 'CONFIRMED' },
    )
    expect(result).not.toBeNull()
    expect(result![0]).toMatchObject({ booking_id: '1', booking_status: 'CONFIRMED' })
    expect(result![1]).toMatchObject({ booking_id: '2', booking_status: 'PENDING' })
    // input untouched
    expect(rows[0]!.booking_status).toBe('PENDING')
  })

  it('sets is_read for the mark_read action', () => {
    const result = computeOptimisticRows(
      [{ id: '5', is_read: false }],
      'mark_read',
      'PATCH',
      { id: '5' },
      {},
    )
    expect(result![0]).toMatchObject({ id: '5', is_read: true })
  })

  it('removes the matching row for DELETE', () => {
    const result = computeOptimisticRows(rows, 'delete', 'DELETE', { booking_id: '1' }, {})
    expect(result).toEqual([{ booking_id: '2', booking_status: 'PENDING' }])
  })
})
