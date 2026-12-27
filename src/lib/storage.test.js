import { expect, it } from 'vitest'
import { cleanList, cleanSettings } from './storage.js'

it('descarta elementos dañados', () => {
  expect(cleanList([null, 3, { id: 'a' }, { id: 5 }, { id: 'b', x: 1 }], ['id'])).toEqual([{ id: 'a' }, { id: 'b', x: 1 }])
  expect(cleanList({ a: 1 }, ['id'])).toEqual([])
})
it('ajustes con tipos incorrectos vuelven al valor inicial', () => {
  const base = { key: '', on: false }
  expect(cleanSettings({ key: null, on: true, extra: 1 }, base)).toEqual({ key: '', on: true })
  expect(cleanSettings(null, base)).toEqual(base)
})
