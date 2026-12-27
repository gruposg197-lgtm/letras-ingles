import { Capacitor, CapacitorHttp } from '@capacitor/core'

// Textos en inglés del Proyecto Gutenberg (dominio público en Estados Unidos).
// id: libro de Gutenberg, compartido entre lecturas. start y end: comienzo del
// primer párrafo que se lee y del primero que ya no.
export const LEVELS = [
  ['Fragmentos', 'Escenas cortas para leer de una vez. Empieza por aquí.'],
  ['Cuentos', 'Un misterio completo en cada uno.'],
  ['Libros completos', 'Para cuando ya leas con más soltura.'],
]

const DOYLE = 'Arthur Conan Doyle'
export const BOOKS = [
  { key: 'encuentro', id: 244, title: 'Holmes Meets Watson', author: DOYLE, level: 'Fragmentos', about: 'Se conocen, y Holmes ya sabe demasiado. 1 minuto', start: '“Dr. Watson, Mr. Sherlock Holmes', end: '“Why, man, it is' },
  { key: 'demasiado-simple', id: 2148, title: 'A Little Too Plain', author: 'Edgar Allan Poe', level: 'Fragmentos', about: 'La policía no entiende un caso muy simple. 2 minutos', start: '“And what is the difficulty now', end: '“And what, after all' },
  { key: 'tres-deseos', id: 12122, title: 'Three Wishes', author: 'W. W. Jacobs', level: 'Fragmentos', about: 'Una pata de mono que concede deseos. 3 minutos', start: 'His three listeners', end: '“If you’ve had your three wishes' },
  { key: 'anuncio', id: 1661, title: 'A Strange Advertisement', author: DOYLE, level: 'Fragmentos', about: 'Un trabajo solo para pelirrojos. 2 minutos', start: 'I took the paper from him and read', end: '“Well, it is just as I have been' },
  { key: 'huellas', id: 2852, title: 'The Footprints', author: DOYLE, level: 'Fragmentos', about: 'Qué había junto al cuerpo. 2 minutos', start: '“On the night of Sir Charles’s death', end: 'Chapter 3.' },
  { key: 'espera', id: 1661, title: 'Waiting in the Dark', author: DOYLE, level: 'Fragmentos', about: 'Holmes y Watson vigilan a oscuras. 3 minutos', start: '“Do not go asleep', end: 'But I saw nothing.' },

  { key: 'pata-de-mono', id: 12122, title: 'The Monkey’s Paw', author: 'W. W. Jacobs', level: 'Cuentos', about: 'El más fácil: frases cortas y mucho diálogo', start: 'Without, the night' },
  { key: 'arresto-lupin', id: 6133, title: 'The Arrest of Arsène Lupin', author: 'Maurice Leblanc', level: 'Cuentos', about: 'Un ladrón escondido entre los pasajeros de un barco', start: 'I. The Arrest', end: 'II. Arsène' },
  { key: 'pelirrojos', id: 1661, title: 'The Red-Headed League', author: DOYLE, level: 'Cuentos', about: 'Un empleo demasiado bueno para ser verdad', start: 'II. THE RED', end: 'III. A CASE' },
  { key: 'carbunclo', id: 1661, title: 'The Blue Carbuncle', author: DOYLE, level: 'Cuentos', about: 'Una joya aparece dentro de un ganso', start: 'VII. THE', end: 'VIII. THE' },
  { key: 'banda-moteada', id: 1661, title: 'The Speckled Band', author: DOYLE, level: 'Cuentos', about: 'Una muerte en un cuarto cerrado', start: 'VIII. THE', end: 'IX. THE' },
  { key: 'cruz-azul', id: 204, title: 'The Blue Cross', author: 'G. K. Chesterton', level: 'Cuentos', about: 'El padre Brown contra un gran ladrón', start: 'Between the silver', end: 'The Secret Garden' },
  { key: 'carta-robada', id: 2148, title: 'The Purloined Letter', author: 'Edgar Allan Poe', level: 'Cuentos', about: 'Una carta escondida a la vista. Difícil', start: 'At Paris, just after', end: 'THE THOUSAND-AND-SECOND' },

  { key: '6133', id: 6133, title: 'Arsène Lupin, Gentleman-Burglar', author: 'Maurice Leblanc', level: 'Libros completos', start: 'I. The Arrest' },
  { key: '1661', id: 1661, title: 'The Adventures of Sherlock Holmes', author: DOYLE, level: 'Libros completos', start: 'I. A SCANDAL' },
  { key: '834', id: 834, title: 'The Memoirs of Sherlock Holmes', author: DOYLE, level: 'Libros completos', start: 'I am afraid, Watson' },
  { key: '2852', id: 2852, title: 'The Hound of the Baskervilles', author: DOYLE, level: 'Libros completos', start: 'Chapter 1. Mr' },
  { key: '244', id: 244, title: 'A Study in Scarlet', author: DOYLE, level: 'Libros completos', start: 'CHAPTER I. MR' },
  { key: '1685', id: 1685, title: 'The Mystery of the Yellow Room', author: 'Gaston Leroux', level: 'Libros completos', start: 'It is not without', end: '[Transcriber’s Notes' },
  { key: '204', id: 204, title: 'The Innocence of Father Brown', author: 'G. K. Chesterton', level: 'Libros completos', start: 'Between the silver' },
  { key: '43', id: 43, title: 'Dr Jekyll and Mr Hyde', author: 'Robert Louis Stevenson', level: 'Libros completos', start: 'Mr. Utterson the lawyer' },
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
    .filter((p) => /[\p{L}\p{N}]/u.test(p) && !/^(?:\S{1,2}\s{2,})+\S{1,2}$/.test(p) && !/^End of (the )?Project Gutenberg/i.test(p))
}

export function section(paragraphs, { start, end }) {
  const from = start ? Math.max(0, paragraphs.findIndex((p) => p.startsWith(start))) : 0
  const to = end ? paragraphs.findIndex((p, i) => i > from && p.startsWith(end)) : -1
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

export async function openBook(book) {
  const cache = await caches.open('textos')
  const key = `/texto/${book.id}`
  const saved = await cache.match(key)
  if (saved) return section(await saved.json(), book)
  let raw
  try {
    raw = await download(book.id)
  } catch (e) {
    throw new Error(`No se pudo descargar el libro (${e.message}). Revisa tu internet e intenta otra vez.`)
  }
  const paragraphs = parseBook(raw)
  if (paragraphs.length < 5) throw new Error('El libro llegó incompleto. Intenta otra vez.')
  await cache.put(key, new Response(JSON.stringify(paragraphs))).catch(() => {})
  // Copias de versiones anteriores, que ya no se usan.
  caches.delete('libros').catch(() => {})
  return section(paragraphs, book)
}
