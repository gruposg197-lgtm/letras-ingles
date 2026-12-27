// Separa un texto en palabras y separadores; unirlos devuelve el texto original.
export function tokenize(text) {
  const parts = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*['’]?|[^\p{L}\p{N}]+/gu) ?? []
  return parts.map((value) => ({ value, word: /[\p{L}\p{N}]/u.test(value) }))
}

export function rangeText(tokens, from, to) {
  const [a, b] = from <= to ? [from, to] : [to, from]
  return tokens.slice(a, b + 1).map((t) => t.value).join('').trim()
}

// Fragmento de hasta ~300 letras alrededor de lo seleccionado.
export function excerpt(tokens, from, to) {
  const text = tokens.map((t) => t.value).join('')
  if (text.length <= 300) return text
  const length = (list) => list.reduce((n, t) => n + t.value.length, 0)
  const start = length(tokens.slice(0, from))
  const end = start + length(tokens.slice(from, to + 1))
  let a = Math.max(0, start - 120)
  let b = Math.min(text.length, end + 120)
  while (a > 0 && a < start && text[a - 1] !== ' ') a++
  while (b < text.length && b > end && text[b] !== ' ') b--
  return `${a > 0 ? '…' : ''}${text.slice(a, b).trim()}${b < text.length ? '…' : ''}`
}

const normalize = (s) => s.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim()
export const wordKey = normalize

export function shuffle(items, random = Math.random) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Índice de textos guardados por su primera palabra, para buscarlos rápido.
export function learningIndex(texts) {
  const index = new Map()
  for (const text of texts) {
    const words = tokenize(text).filter((t) => t.word).map((t) => normalize(t.value))
    if (words.length) index.set(words[0], [...(index.get(words[0]) ?? []), words])
  }
  return index
}

// Posiciones de los fragmentos que forman parte de algo guardado.
export function learningMarks(tokens, index) {
  const marks = new Set()
  if (!index.size) return marks
  const at = tokens.flatMap((t, i) => (t.word ? [i] : []))
  const words = at.map((i) => normalize(tokens[i].value))
  words.forEach((word, n) => {
    for (const phrase of index.get(word) ?? []) {
      if (!phrase.every((p, k) => words[n + k] === p)) continue
      for (let i = at[n]; i <= at[n + phrase.length - 1]; i++) marks.add(i)
    }
  })
  return marks
}
