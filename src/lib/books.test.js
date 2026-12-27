import { expect, it } from 'vitest'
import { parseBook } from './books.js'

it('quita la licencia, une líneas y omite ilustraciones', () => {
  const raw = '\uFEFFLicencia\r\n*** START OF THE PROJECT GUTENBERG EBOOK X ***\r\n\r\n\r\nCHAPTER I\r\n\r\nAlice was _very_\r\ntired.\r\n\r\n[Illustration: cat]\r\n\r\n* * * *\r\n\r\nEnd.\r\n*** END OF THE PROJECT GUTENBERG EBOOK X ***\r\nmás licencia'
  expect(parseBook(raw)).toEqual(['CHAPTER I', 'Alice was very tired.', 'End.'])
})
it('quita ilustraciones de varios párrafos', () => {
  expect(parseBook('One.\n\n[Illustration:\n\nA title [_Copyright_]\n\nby X.]\n\n[Picture: Book cover]\n\nTwo.')).toEqual(['One.', 'Two.'])
})
it('abre en la lectura: sin prólogo, anexos ni listas de letras', () => {
  const raw = 'Preface\n\nLESSON 1 is great.\n\nLesson 1\n\na   e   d\n\nA cat.\n\nSLATE EXERCISES\n\nabc'
  expect(parseBook(raw, { start: 'Lesson 1', end: 'SLATE EX' })).toEqual(['Lesson 1', 'A cat.'])
  expect(parseBook('A cat.\n\nTwo.', { start: 'no existe' })).toEqual(['A cat.', 'Two.'])
})
it('sin marcas usa todo', () => expect(parseBook('a\n\nb')).toEqual(['a', 'b']))
