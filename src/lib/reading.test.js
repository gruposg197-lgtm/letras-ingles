import { expect, it } from 'vitest'
import { addReading, GOAL_SECONDS, readToday } from './reading.js'

const day = new Date(2026, 4, 1)
it('suma por día y empieza de cero al siguiente', () => {
  const s = addReading(addReading(null, 5, day), 5, day)
  expect(readToday(s, day)).toBe(10)
  expect(readToday(s, new Date(2026, 4, 2))).toBe(0)
  expect(readToday(addReading(s, 5, new Date(2026, 4, 2)), new Date(2026, 4, 2))).toBe(5)
})
it('aguanta datos dañados', () => expect(readToday(addReading({ day: 3, seconds: 'x' }, 5, day), day)).toBe(5))
it('la meta son 10 minutos', () => expect(GOAL_SECONDS).toBe(600))
