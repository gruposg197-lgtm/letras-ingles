import { Capacitor, CapacitorHttp } from '@capacitor/core'

// Textos en inglés del Proyecto Gutenberg (dominio público en Estados Unidos).
// start y end: comienzo del primer párrafo de lectura y del primer anexo.
export const LEVELS = [
  ['Para empezar', 'Frases cortas y palabras básicas. Si empiezas de cero, abre el primero.'],
  ['Fácil', 'Cuentos conocidos, con frases más largas.'],
  ['Intermedio', ''],
  ['Avanzado', ''],
]

export const BOOKS = [
  { id: 14642, title: "McGuffey's Primer", author: 'William McGuffey', level: 'Para empezar', about: 'Desde cero: "A cat. A rat."', start: 'Lesson 1', end: 'SLATE EXERCISES' },
  { id: 7841, title: 'A Primary Reader', author: 'E. Louise Smythe', level: 'Para empezar', about: 'Cuentos clásicos en frases muy cortas', start: 'THE UGLY DUCKLING.' },
  { id: 14848, title: 'The Story of Miss Moppet', author: 'Beatrix Potter', level: 'Para empezar', about: 'Se lee en 3 minutos', start: 'This is a Pussy' },
  { id: 18155, title: 'The Three Little Pigs', author: 'L. Leslie Brooke', level: 'Para empezar', about: 'Los tres cerditos, con frases que se repiten', start: 'Once upon a time', end: 'UNIFORM WITH' },
  { id: 15077, title: 'The Tale of Mr. Jeremy Fisher', author: 'Beatrix Potter', level: 'Para empezar', about: 'Una rana sale a pescar', start: 'Once upon a time' },
  { id: 14838, title: 'The Tale of Peter Rabbit', author: 'Beatrix Potter', level: 'Para empezar', about: 'El conejo travieso', start: 'Once upon a time' },
  { id: 21, title: "Aesop's Fables", author: 'Aesop', level: 'Fácil' },
  { id: 55, title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum', level: 'Fácil' },
  { id: 902, title: 'The Happy Prince and Other Tales', author: 'Oscar Wilde', level: 'Fácil' },
  { id: 11, title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll', level: 'Intermedio' },
  { id: 16, title: 'Peter Pan', author: 'J. M. Barrie', level: 'Intermedio' },
  { id: 113, title: 'The Secret Garden', author: 'Frances Hodgson Burnett', level: 'Intermedio' },
  { id: 1661, title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', level: 'Avanzado' },
  { id: 35, title: 'The Time Machine', author: 'H. G. Wells', level: 'Avanzado' },
  { id: 43, title: 'Dr Jekyll and Mr Hyde', author: 'Robert Louis Stevenson', level: 'Avanzado' },
  { id: 1342, title: 'Pride and Prejudice', author: 'Jane Austen', level: 'Avanzado' },
]

export const PAGE_SIZE = 12

export function parseBook(raw, { start: opening, end: appendix } = {}) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const start = text.match(/^\*\*\* ?START OF.*$/m)
  const end = text.search(/^\*\*\* ?END OF/m)
  const body = text.slice(start ? start.index + start[0].length : 0, end < 0 ? undefined : end)
  const paragraphs = body
    .replace(/\[(?:Illustration|Picture)(?:[^[\]]|\[[^\]]*\])*\]/gi, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').replace(/_/g, '').trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p) && !/^(?:\S{1,2}\s{2,})+\S{1,2}$/.test(p) && !/^End of (the )?Project Gutenberg/i.test(p))
  const from = opening ? Math.max(0, paragraphs.findIndex((p) => p.startsWith(opening))) : 0
  const to = appendix ? paragraphs.findIndex((p, i) => i > from && p.startsWith(appendix)) : -1
  return paragraphs.slice(from, to < 0 ? undefined : to)
}

async function download(id) {
  const url = `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`
  if (!Capacitor.isNativePlatform()) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    return res.text()
  }
  // La petición nativa evita el bloqueo entre sitios del navegador.
  const res = await CapacitorHttp.get({ url, responseType: 'text' })
  if (res.status !== 200) throw new Error(String(res.status))
  return res.data
}

export async function openBook({ id, start, end }) {
  const cache = await caches.open('libros')
  const key = `/libro/${id}`
  const saved = await cache.match(key)
  if (saved) return saved.json()
  let raw
  try {
    raw = await download(id)
  } catch (e) {
    throw new Error(`No se pudo descargar el libro (${e.message}). Revisa tu internet e intenta otra vez.`)
  }
  const paragraphs = parseBook(raw, { start, end })
  if (paragraphs.length < 5) throw new Error('El libro llegó incompleto. Intenta otra vez.')
  await cache.put(key, new Response(JSON.stringify(paragraphs))).catch(() => {})
  return paragraphs
}
