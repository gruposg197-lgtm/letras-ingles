import { expect, it } from 'vitest'
import { addWord, currentStreak, dueWords, hasWord, learningTexts, markKnown, review, touchStreak } from './srs.js'

const DAY = 86_400_000
it('no duplica palabras', () => {
  const w = addWord(addWord([], { text: 'Give up', meaning: 'rendirse' }, 0), { text: 'give  UP', meaning: 'Rendirse' }, 0)
  expect(w).toHaveLength(1)
  expect(hasWord(w, 'GIVE UP', 'rendirse')).toBe(true)
})
it('la misma palabra con otro significado es otra tarjeta', () => {
  const w = addWord(addWord([], { text: 'run', meaning: 'correr' }, 0), { text: 'run', meaning: 'dirigir' }, 0)
  expect(w).toHaveLength(2)
  expect(hasWord(w, 'Run', 'Dirigir')).toBe(true)
  expect(hasWord(w, 'run', 'racha')).toBe(false)
})
it('lo que ya se sabe deja de marcarse sin borrarse, y se puede volver a aprender', () => {
  let w = addWord(addWord([], { text: 'run', meaning: 'correr' }, 0), { text: 'fox', meaning: 'zorro' }, 0)
  w = markKnown(w, 'Run')
  expect(w).toHaveLength(2)
  expect(learningTexts(w)).toEqual(['fox'])
  expect(hasWord(w, 'run', 'correr')).toBe(false)
  w = addWord(w, { text: 'run', meaning: 'correr' }, 0)
  expect(w).toHaveLength(2)
  expect(learningTexts(w)).toEqual(['fox', 'run'])
})
it('espacia los repasos y vuelve al inicio si falla', () => {
  let w = addWord([], { text: 'a', meaning: 'b' }, 0)
  const gaps = []
  for (let i = 0; i < 7; i++) { w = review(w, 'a|b', true, 0); gaps.push(w[0].due / DAY) }
  expect(gaps).toEqual([1, 3, 7, 14, 30, 90, 90])
  w = review(w, 'a|b', false, 5)
  expect(w[0]).toMatchObject({ step: 0, due: 5 })
  expect(dueWords(w, 4)).toEqual([])
  expect(dueWords(w, 5)).toHaveLength(1)
})
it('racha: suma, no repite el día y se reinicia', () => {
  let s = touchStreak(null, new Date(2026, 1, 28))
  s = touchStreak(s, new Date(2026, 1, 28, 23))
  s = touchStreak(s, new Date(2026, 2, 1))
  expect(s.count).toBe(2)
  expect(currentStreak(s, new Date(2026, 2, 2))).toBe(2)
  expect(currentStreak(s, new Date(2026, 2, 3))).toBe(0)
  expect(touchStreak(s, new Date(2026, 2, 5)).count).toBe(1)
})
