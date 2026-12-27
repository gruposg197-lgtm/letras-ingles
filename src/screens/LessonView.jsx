import { useState } from 'react'
import { sameSentence } from '../lib/lessons.js'
import { useStore } from '../store.jsx'
import Speak from '../ui/Speak.jsx'
import Tappable from '../ui/Tappable.jsx'
import { MatchGame, QuizGame } from './Games.jsx'

export default function LessonView({ id }) {
  const { lessons } = useStore()
  if (id === 'parejas') return <MatchGame />
  if (id === 'elige' || id === 'escucha') return <QuizGame listen={id === 'escucha'} />
  const lesson = lessons.find((l) => l.id === id)
  if (!lesson) return <p className="empty">Esa lección ya no está. <a href="#/lecciones">Ver lecciones</a></p>
  return <Lesson lesson={lesson} />
}

function Lesson({ lesson }) {
  const { setLessons, touch } = useStore()
  const [step, setStep] = useState(-1)
  const [score, setScore] = useState(0)
  const total = lesson.exercises.length

  function next(correct) {
    const points = score + (correct ? 1 : 0)
    setScore(points)
    setStep(step + 1)
    if (step + 1 === total) {
      setLessons((all) => all.map((l) => (l.id === lesson.id ? { ...l, score: points } : l)))
      touch()
    }
  }
  if (step >= total) {
    return (
      <div className="empty">
        <h1>{score} de {total}</h1>
        <p>Lección terminada.</p>
        <button onClick={() => { setStep(-1); setScore(0) }}>Repetirla</button>
        <a className="button quiet" href="#/lecciones">Volver a lecciones</a>
      </div>
    )
  }
  if (step >= 0) return <Exercise key={step} exercise={lesson.exercises[step]} label={`${step + 1} de ${total}`} onNext={next} />

  const context = lesson.dialogue.map((d) => `${d.speaker}: ${d.en}`).join('\n')
  return (
    <>
      <h1>{lesson.title}</h1>
      <p>{lesson.intro}</p>
      {lesson.dialogue.map((d, i) => (
        <div className="line" key={i}>
          <div>
            <small>{d.speaker}</small>
            <Tappable text={d.en} source={`Lección: ${lesson.title}`} context={context} />
            <details><summary>Traducción</summary>{d.es}</details>
          </div>
          <Speak text={d.en} />
        </div>
      ))}
      <button onClick={() => setStep(0)}>Empezar ejercicios</button>
    </>
  )
}

function Exercise({ exercise, label, onNext }) {
  const [picked, setPicked] = useState([])
  const [done, setDone] = useState(false)
  const order = exercise.type === 'order'
  const answer = order ? picked.map((i) => exercise.options[i]).join(' ') : exercise.options[picked[0]]
  const correct = order ? sameSentence(answer, exercise.answer) : answer === exercise.answer

  return (
    <>
      <p className="muted">{label}</p>
      <h2>{exercise.prompt}</h2>
      {order && <p className="built" lang="en">{answer || 'Toca las palabras en orden'}</p>}
      <div className={order ? 'chips' : 'stack'}>
        {exercise.options.map((o, i) => (
          <button key={i} disabled={done || (order && picked.includes(i))} aria-pressed={picked.includes(i)}
            className={done && !order ? (o === exercise.answer ? 'right option' : picked[0] === i ? 'wrong option' : 'option') : 'option'}
            onClick={() => { if (order) setPicked([...picked, i]); else { setPicked([i]); setDone(true) } }}>{o}</button>
        ))}
      </div>
      {order && !done && (
        <div className="row">
          <button className="quiet" disabled={!picked.length} onClick={() => setPicked(picked.slice(0, -1))}>Quitar última</button>
          <button disabled={picked.length !== exercise.options.length} onClick={() => setDone(true)}>Revisar</button>
        </div>
      )}
      {done && (
        <div role="status" className="stack">
          <p><strong>{correct ? 'Correcto' : 'Casi'}</strong>{!correct && <>. Era: <span lang="en">{exercise.answer}</span></>}</p>
          <button onClick={() => onNext(correct)}>Continuar</button>
        </div>
      )}
    </>
  )
}
