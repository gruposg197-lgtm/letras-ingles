import { expect, it } from 'vitest'
import { excerpt, learningIndex, learningMarks, rangeText, shuffle, tokenize, wordKey } from './text.js'

it('mantiene contracciones y reconstruye el texto', () => {
  const line = "Don't stop me now, I'm havin' a good-time!"
  const t = tokenize(line)
  expect(t.filter((x) => x.word).map((x) => x.value)).toEqual(["Don't", 'stop', 'me', 'now', "I'm", "havin'", 'a', 'good-time'])
  expect(t.map((x) => x.value).join('')).toBe(line)
})
it('selecciona en ambos sentidos', () => {
  const t = tokenize('give it up, now')
  expect(rangeText(t, 0, 4)).toBe('give it up')
  expect(rangeText(t, 4, 0)).toBe('give it up')
})
it('el extracto contiene lo tocado aunque se repita antes', () => {
  const text = 'run '.repeat(200) + 'and then the fox could run away. ' + 'more words here '.repeat(40)
  const tokens = tokenize(text)
  const i = tokens.findIndex((t) => t.value === 'fox')
  const cut = excerpt(tokens, i, i)
  expect(cut).toContain('the fox could')
  expect(cut.length).toBeLessThan(340)
  expect(excerpt(tokenize('short line'), 0, 0)).toBe('short line')
})
it('marca palabras y frases que se están aprendiendo', () => {
  const tokens = tokenize('He gave up. Escape! Never give, gave us')
  const marked = learningMarks(tokens, learningIndex(['escape', 'gave up', '...']))
  expect(tokens.filter((_, i) => marked.has(i)).map((t) => t.value)).toEqual(['gave', ' ', 'up', 'Escape'])
})
it('texto vacío', () => expect(tokenize('')).toEqual([]))
it('normaliza la clave', () => expect(wordKey(' Don’t  Stop')).toBe("don't stop"))
it('mezclar conserva los elementos', () => expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]))
