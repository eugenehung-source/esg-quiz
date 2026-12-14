import { test, expect } from 'vitest'
import { UNITS } from '../data/units.js'
import { validateBank } from '../src/bank-check.js'
import { makeQ } from './fixtures.js'

const errs = (bank) => validateBank(bank, UNITS)
const esg = (o = {}) => makeQ({ id: 'esg-001', unit: 'policy', ...o })

test('合法題庫沒有錯誤', () => expect(errs([esg()])).toEqual([]))

test('3 個選項的題目合法', () =>
  expect(errs([esg({ options: ['甲', '乙', '丙'], answer: [2] })])).toEqual([]))

test('2 個選項的題目不合法', () =>
  expect(errs([esg({ options: ['甲', '乙'], answer: [1] })]).join()).toMatch('esg-001'))

test('id 須為 esg- 加三位數', () => {
  expect(errs([esg({ id: 'esg-110' })])).toEqual([])
  expect(errs([esg({ id: 'esg-01' })]).join()).toMatch('esg-01')
  expect(errs([esg({ id: 'esg-0001' })]).join()).toMatch('esg-0001')
  expect(errs([esg({ id: 'coke-001' })]).join()).toMatch('coke-001')
})

test('空 explanation 不報錯，且不要求 explanationKind', () => {
  expect(errs([esg({ explanation: '', explanationKind: undefined })])).toEqual([])
  expect(errs([esg({ explanation: '  ' })])).toEqual([])
})

test('有 explanation 時 explanationKind 仍須合法', () =>
  expect(errs([esg({ explanation: '說明', explanationKind: '亂寫' })]).join()).toMatch('esg-001'))

test('id 重複', () =>
  expect(errs([esg(), esg({ stem: '另一題' })]).join()).toMatch('esg-001'))

test('unit 不在 UNITS 內', () =>
  expect(errs([esg({ unit: 'xx' })]).join()).toMatch('esg-001'))

test('答案索引超出選項範圍或為空', () => {
  expect(errs([esg({ id: 'esg-002', answer: [4] })]).join()).toMatch('esg-002')
  expect(errs([esg({ id: 'esg-003', answer: [] })]).join()).toMatch('esg-003')
})

test('單選題只能有一個答案', () =>
  expect(errs([esg({ id: 'esg-004', multi: false, answer: [0, 1] })]).join()).toMatch('esg-004'))

test('disputed 為 true 時 disputeNote 不可空白', () => {
  expect(errs([esg({ id: 'esg-008', disputed: true, disputeNote: ' ' })]).join()).toMatch('esg-008')
  expect(errs([esg({ id: 'esg-009', disputed: true, disputeNote: '作者註記' })])).toEqual([])
})

test('sources 不可為空', () =>
  expect(errs([esg({ id: 'esg-010', sources: [] })]).join()).toMatch('esg-010'))

test('題幹與選項集合相同的兩題視為重複', () => {
  const a = esg({ id: 'esg-011', options: ['甲', '乙', '丙', '丁'], answer: [0] })
  const b = esg({ id: 'esg-012', options: [' 丁', '丙', '乙', '甲 '], answer: [3] })
  expect(errs([a, b]).join()).toMatch('esg-012')
})
