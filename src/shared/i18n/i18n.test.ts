import { describe, expect, test } from 'bun:test'
import { dictionaries, SUPPORTED_LANGUAGES } from './config'

type Node = string | string[] | { [key: string]: Node }

function paths(node: Node, prefix = ''): string[] {
  if (typeof node === 'string') return [prefix]
  if (Array.isArray(node)) return node.map((_, index) => `${prefix}[${index}]`)
  return Object.entries(node).flatMap(([key, value]) =>
    paths(value as Node, prefix ? `${prefix}.${key}` : key),
  )
}

function entries(node: Node, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]]
  if (Array.isArray(node)) return node.map((value, index) => [`${prefix}[${index}]`, value])
  return Object.entries(node).flatMap(([key, value]) =>
    entries(value as Node, prefix ? `${prefix}.${key}` : key),
  )
}

const THAI = /[฀-๿]/

/** Places where Thai script in the English dictionary is the point. */
const THAI_IS_INTENTIONAL = new Set(['common.brandLatin', 'common.lang.th'])

describe('translations', () => {
  test('both languages are registered', () => {
    expect(Object.keys(dictionaries).sort()).toEqual([...SUPPORTED_LANGUAGES].sort())
  })

  test('every language has exactly the same keys', () => {
    const reference = paths(dictionaries.th as unknown as Node).sort()
    for (const language of SUPPORTED_LANGUAGES) {
      expect(paths(dictionaries[language] as unknown as Node).sort()).toEqual(reference)
    }
  })

  test('no string is empty or padded with stray whitespace', () => {
    for (const language of SUPPORTED_LANGUAGES) {
      for (const [path, value] of entries(dictionaries[language] as unknown as Node)) {
        // The actions column header is deliberately blank.
        if (path.endsWith('table.actions')) continue
        expect(value.length, `${language}.${path} is empty`).toBeGreaterThan(0)
        expect(value, `${language}.${path} has stray whitespace`).toBe(value.trim())
      }
    }
  })

  test('highlight markers come in pairs and stay in the notes that render them', () => {
    for (const language of SUPPORTED_LANGUAGES) {
      for (const [path, value] of entries(dictionaries[language] as unknown as Node)) {
        if (!value.includes('**')) continue
        expect(value.split('**').length % 2, `${language}.${path}`).toBe(1)
        expect(path, `${language}.${path}`).toMatch(/notes?\b/i)
      }
    }
  })

  test('the English dictionary is not silently falling back to Thai', () => {
    const leftovers = entries(dictionaries.en as unknown as Node)
      .filter(([path, value]) => THAI.test(value) && !THAI_IS_INTENTIONAL.has(path))
      .map(([path]) => path)
    expect(leftovers).toEqual([])
  })

  test('month names are twelve in every language', () => {
    for (const language of SUPPORTED_LANGUAGES) {
      expect(dictionaries[language].common.monthsShort).toHaveLength(12)
    }
  })

  test('the two languages actually differ where they should', () => {
    const th = entries(dictionaries.th as unknown as Node)
    const en = new Map(entries(dictionaries.en as unknown as Node))
    // Terms of art such as "Yield on cost" are the same in both on purpose;
    // anything Thai script that came through untranslated is not.
    const identical = th.filter(([path, value]) => en.get(path) === value && THAI.test(value))
    expect(identical.map(([path]) => path)).toEqual(['common.lang.th'])
  })
})
