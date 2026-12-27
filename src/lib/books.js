import { Capacitor, CapacitorHttp } from '@capacitor/core'

// Textos en inglés del Proyecto Gutenberg (dominio público en Estados Unidos).
export const BOOKS = [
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

export function parseBook(raw) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const start = text.match(/^\*\*\* ?START OF.*$/m)
  const end = text.search(/^\*\*\* ?END OF/m)
  const body = text.slice(start ? start.index + start[0].length : 0, end < 0 ? undefined : end)
  return body
    .replace(/\[(?:Illustration|Picture)(?:[^[\]]|\[[^\]]*\])*\]/gi, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').replace(/_/g, '').trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p))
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

export async function openBook(id) {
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
  const paragraphs = parseBook(raw)
  if (paragraphs.length < 5) throw new Error('El libro llegó incompleto. Intenta otra vez.')
  await cache.put(key, new Response(JSON.stringify(paragraphs))).catch(() => {})
  return paragraphs
}
