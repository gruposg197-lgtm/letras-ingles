import { shuffle, wordKey } from './text.js'

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
export const TOPICS = ['Saludos y presentaciones', 'En el restaurante', 'Viajes y aeropuerto', 'Trabajo y entrevistas', 'Salud y citas médicas', 'Compras', 'Familia y amigos', 'Tecnología', 'Planes para el futuro', 'Contar una historia']

const clean = (s) => wordKey(s).replace(/[.,!?;:"“”¡¿]/g, '').replace(/\s+/g, ' ').trim()
export const sameSentence = (a, b) => clean(a) === clean(b)

// Descarta ejercicios que no se podrían resolver.
export function prepareLesson(lesson) {
  const exercises = lesson.exercises.flatMap((e) => {
    if (e.type === 'order') {
      const words = e.answer.split(/\s+/).filter(Boolean)
      return words.length >= 2 ? [{ ...e, options: shuffle(words) }] : []
    }
    const options = [...new Set(e.options)]
    return options.length >= 2 && options.includes(e.answer) ? [{ ...e, options: shuffle(options) }] : []
  })
  if (!exercises.length) throw new Error('La lección salió incompleta. Intenta otra vez.')
  return { ...lesson, exercises }
}

// Pregunta de opción múltiple a partir de las palabras guardadas.
export function quizFrom(words, count = 8, random = Math.random) {
  const unique = words.filter((w, i) => words.findIndex((x) => x.meaning === w.meaning) === i)
  if (unique.length < 4) return []
  return shuffle(unique, random).slice(0, count).map((word) => ({
    word,
    options: shuffle([word, ...shuffle(unique.filter((w) => w !== word), random).slice(0, 3)], random),
  }))
}
