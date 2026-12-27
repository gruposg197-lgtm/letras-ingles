import { expect, it } from 'vitest'
import { prepareLesson, quizFrom, sameSentence } from './lessons.js'

it('descarta ejercicios imposibles', () => {
  const l = prepareLesson({ exercises: [
    { type: 'choice', answer: 'x', options: ['a', 'b'] },
    { type: 'choice', answer: 'a', options: ['a', 'b', 'b'] },
    { type: 'order', answer: 'I am here.', options: [] },
    { type: 'order', answer: 'Hi', options: [] },
  ] })
  expect(l.exercises.map((e) => [...e.options].sort())).toEqual([['a', 'b'], ['I', 'am', 'here.'].sort()])
})
it('falla si no queda ninguno', () => expect(() => prepareLesson({ exercises: [] })).toThrow(/incompleta/))
it('compara frases sin puntuación', () => expect(sameSentence('I’m here now.', "i'm here now")).toBe(true))
it('el cuestionario siempre incluye la correcta y no repite significados', () => {
  const words = ['a', 'b', 'c', 'd', 'd'].map((m, i) => ({ key: String(i), meaning: m }))
  const quiz = quizFrom(words)
  expect(quiz).toHaveLength(4)
  for (const q of quiz) {
    expect(q.options).toContain(q.word)
    expect(new Set(q.options.map((o) => o.meaning)).size).toBe(4)
  }
  expect(quizFrom(words.slice(0, 3))).toEqual([])
})
