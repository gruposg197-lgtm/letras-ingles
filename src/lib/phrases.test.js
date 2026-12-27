import { expect, it } from 'vitest'
import { PER_DAY, PHRASES, phrasesFor } from './phrases.js'

it('da tres frases, las mismas todo el día y otras al siguiente', () => {
  const morning = phrasesFor(new Date(2026, 4, 1, 0, 5))
  expect(morning).toHaveLength(PER_DAY)
  expect(phrasesFor(new Date(2026, 4, 1, 23, 55))).toEqual(morning)
  expect(phrasesFor(new Date(2026, 4, 2)).some((p) => morning.includes(p))).toBe(false)
})
it('recorre todas antes de repetir', () => {
  const days = PHRASES.length / PER_DAY
  expect(Number.isInteger(days)).toBe(true)
  const seen = Array.from({ length: days }, (_, i) => phrasesFor(new Date(2026, 9, 1 + i))).flat()
  expect(new Set(seen).size).toBe(PHRASES.length)
})
it('ninguna está repetida ni incompleta, y el ejemplo la contiene', () => {
  expect(new Set(PHRASES.map((p) => p.text)).size).toBe(PHRASES.length)
  for (const p of PHRASES) {
    expect(p.meaning && p.line && p.say).toBeTruthy()
    expect(p.line.toLowerCase()).toContain(p.text.toLowerCase().replace(/[.?!]$/, ''))
  }
})
