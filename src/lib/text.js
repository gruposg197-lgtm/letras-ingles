// Separa un texto en palabras y separadores; unirlos devuelve el texto original.
export function tokenize(text) {
  const parts = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*['’]?|[^\p{L}\p{N}]+/gu) ?? []
  return parts.map((value) => ({ value, word: /[\p{L}\p{N}]/u.test(value) }))
}

export function rangeText(tokens, from, to) {
  const [a, b] = from <= to ? [from, to] : [to, from]
  return tokens.slice(a, b + 1).map((t) => t.value).join('').trim()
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
