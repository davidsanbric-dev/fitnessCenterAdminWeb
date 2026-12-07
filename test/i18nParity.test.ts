import { describe, expect, it } from 'vitest'

import { uiMessages } from '~/config/uiMessages'
import { toastMessages } from '~/config/toastMessages'

// Guards against the silent i18n drift the dictionaries are prone to: a key
// added to one locale but not the other just falls back at runtime with no
// signal. These tests fail loudly instead.
const parity = (dict: Record<string, Record<string, string>>) => {
  const en = Object.keys(dict.en ?? {}).sort()
  const es = Object.keys(dict.es ?? {}).sort()
  const missingInEs = en.filter((k) => !(dict.es ?? {})[k])
  const missingInEn = es.filter((k) => !(dict.en ?? {})[k])
  return { missingInEs, missingInEn }
}

describe('uiMessages locale parity', () => {
  it('has the same keys in en and es', () => {
    const { missingInEs, missingInEn } = parity(uiMessages)
    expect(missingInEs, `keys missing from es: ${missingInEs.join(', ')}`).toEqual([])
    expect(missingInEn, `keys missing from en: ${missingInEn.join(', ')}`).toEqual([])
  })
})

describe('toastMessages locale parity', () => {
  it('has the same keys in en and es', () => {
    const { missingInEs, missingInEn } = parity(toastMessages)
    expect(missingInEs, `keys missing from es: ${missingInEs.join(', ')}`).toEqual([])
    expect(missingInEn, `keys missing from en: ${missingInEn.join(', ')}`).toEqual([])
  })
})
