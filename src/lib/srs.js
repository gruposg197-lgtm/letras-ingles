import { wordKey } from './text.js'

const DAY = 86_400_000
const STEPS = [1, 3, 7, 14, 30, 90]

const cardKey = (text, meaning) => `${wordKey(text)}|${wordKey(meaning)}`

export function addWord(words, entry, now = Date.now()) {
  const key = cardKey(entry.text, entry.meaning)
  if (words.some((w) => w.key === key)) return words.map((w) => (w.key === key && w.known ? { ...w, known: false } : w))
  return [{ ...entry, key, step: 0, due: now }, ...words]
}

export const hasWord = (words, text, meaning) => words.some((w) => w.key === cardKey(text, meaning) && !w.known)
export const learningTexts = (words) => words.filter((w) => !w.known).map((w) => w.text)
// Deja de marcarse en los textos, pero la tarjeta sigue en Palabras.
export const markKnown = (words, text) => words.map((w) => (wordKey(w.text) === wordKey(text) ? { ...w, known: true } : w))
export const dueWords = (words, now = Date.now()) => words.filter((w) => w.due <= now).sort((a, b) => a.due - b.due)

export function review(words, key, knew, now = Date.now()) {
  return words.map((w) => {
    if (w.key !== key) return w
    if (!knew) return { ...w, step: 0, due: now }
    return { ...w, step: Math.min(w.step + 1, STEPS.length), due: now + STEPS[Math.min(w.step, STEPS.length - 1)] * DAY }
  })
}

export const dayId = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
const dayBefore = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)

// streak: { last: 'AAAA-M-D', count }
export function touchStreak(streak, now = new Date()) {
  if (streak?.last === dayId(now)) return streak
  return { last: dayId(now), count: streak?.last === dayId(dayBefore(now)) ? streak.count + 1 : 1 }
}
export function currentStreak(streak, now = new Date()) {
  return streak && [dayId(now), dayId(dayBefore(now))].includes(streak.last) ? streak.count : 0
}
