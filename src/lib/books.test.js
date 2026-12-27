import { expect, it } from 'vitest'
import { BOOKS, LEVELS, parseBook, section } from './books.js'

it('quita la licencia, une líneas y omite ilustraciones', () => {
  const raw = '\uFEFFLicencia\r\n*** START OF THE PROJECT GUTENBERG EBOOK X ***\r\n\r\n\r\nCHAPTER I\r\n\r\nAlice was _very_\r\ntired.\r\n\r\n[Illustration: cat]\r\n\r\n* * * *\r\n\r\nEnd.\r\n*** END OF THE PROJECT GUTENBERG EBOOK X ***\r\nmás licencia'
  expect(parseBook(raw)).toEqual(['CHAPTER I', 'Alice was very tired.', 'End.'])
})
it('quita ilustraciones de varios párrafos', () => {
  expect(parseBook('One.\n\n[Illustration:\n\nA title [_Copyright_]\n\nby X.]\n\n[Picture: Book cover]\n\nTwo.')).toEqual(['One.', 'Two.'])
})
it('recorta un fragmento, y sin marcas reconocidas deja todo', () => {
  const all = ['Contents', 'II. TWO', 'A cat.', 'III. THREE', 'A dog.']
  expect(section(all, { start: 'II. TWO', end: 'III.' })).toEqual(['II. TWO', 'A cat.'])
  expect(section(all, { start: 'III.' })).toEqual(['III. THREE', 'A dog.'])
  expect(section(all, { start: 'no existe' })).toEqual(all)
})
it('cada lectura tiene clave propia y nivel conocido', () => {
  expect(new Set(BOOKS.map((b) => b.key)).size).toBe(BOOKS.length)
  expect(BOOKS.every((b) => LEVELS.some(([level]) => level === b.level))).toBe(true)
})
it('sin marcas usa todo', () => expect(parseBook('a\n\nb')).toEqual(['a', 'b']))
