import { test, expect } from 'vitest'
import { BANK } from '../data/bank.js'
import { UNITS } from '../data/units.js'
import { validateBank } from '../src/bank-check.js'

test('題庫共 110 題', () => expect(BANK).toHaveLength(110))

test('id 為 esg-001…esg-110 依序', () =>
  expect(BANK.map((q) => q.id)).toEqual(
    Array.from({ length: 110 }, (_, i) => `esg-${String(i + 1).padStart(3, '0')}`),
  ))

test('整庫通過 validateBank', () => expect(validateBank(BANK, UNITS)).toEqual([]))

test('每個單元至少有 1 題', () => {
  for (const u of UNITS) expect(BANK.filter((q) => q.unit === u.slug).length, u.slug).toBeGreaterThanOrEqual(1)
})

const ANSWER_TABLE =
  'BACABBCABB ACAACBCBAC BDCCDAABBC DCBDCBABBB DDADABAACB BCDCBADBCA CAACCBADAB CBBDCABBAC CDBAABDDDA CCBDABDDCC BABCDABABD'
    .replace(/\s/g, '')

test('正解總表共 110 題', () => expect(ANSWER_TABLE).toHaveLength(110))

test('每題 answer 對應正解總表', () => {
  for (let n = 1; n <= 110; n++) {
    expect('ABCDE'[BANK[n - 1].answer[0]], `第 ${n} 題`).toBe(ANSWER_TABLE[n - 1])
  }
})

test('僅第 3、9、23、30、72、74 題有爭議，且註記為非空純文字', () => {
  const disputed = BANK.map((q, i) => (q.disputed ? i + 1 : null)).filter(Boolean)
  expect(disputed).toEqual([3, 9, 23, 30, 72, 74])
  for (const n of disputed) {
    const note = BANK[n - 1].disputeNote
    expect(note.trim().length, `第 ${n} 題`).toBeGreaterThan(0)
    expect(note, `第 ${n} 題`).not.toMatch(/<[^>]*>/)
  }
})

test('真實題庫中以「以上」開頭的選項，任何種子下都排在最後', async () => {
  const { presentQuestion } = await import('../src/present.js')
  const { seededRng } = await import('./fixtures.js')
  const anchored = BANK.filter((q) => q.options.some((o) => /^\s*以上/.test(o)))
  expect(anchored.length).toBeGreaterThanOrEqual(4)
  for (const q of anchored) {
    const idx = q.options.map((o, i) => (/^\s*以上/.test(o) ? i : -1)).filter((i) => i >= 0)
    for (let seed = 1; seed <= 200; seed++) {
      const { order } = presentQuestion(q, seededRng(seed * 7919))
      expect(order.slice(order.length - idx.length), q.id).toEqual(idx)
    }
  }
})
