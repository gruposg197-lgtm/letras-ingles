export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

// Quita los elementos dañados: cada uno debe ser un objeto con esos campos de texto.
export function cleanList(value, fields) {
  if (!Array.isArray(value)) return []
  return value.filter((v) => v && fields.every((f) => typeof v[f] === 'string'))
}

export function cleanSettings(value, defaults) {
  return Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, typeof value?.[k] === typeof d ? value[k] : d]))
}
