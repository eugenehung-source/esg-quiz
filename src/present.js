import { shuffle } from './rng.js'

const POSITION_DEPENDENT = /^\s*以上/

export function presentQuestion(q, rng) {
  const indices = q.options.map((_, i) => i)
  if (q.disputed) return { qid: q.id, order: indices } // ✱ 註記以 PDF 字母指稱選項，故不打亂
  const anchored = indices.filter((i) => POSITION_DEPENDENT.test(q.options[i]))
  const free = indices.filter((i) => !POSITION_DEPENDENT.test(q.options[i]))
  return { qid: q.id, order: [...shuffle(free, rng), ...anchored] }
}

export function grade(q, chosen) {
  const picked = new Set(chosen)
  return picked.size === q.answer.length && q.answer.every((i) => picked.has(i))
}
