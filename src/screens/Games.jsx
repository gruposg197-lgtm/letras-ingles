import { useEffect, useState } from 'react'
import { quizFrom } from '../lib/lessons.js'
import { speak } from '../lib/speech.js'
import { shuffle } from '../lib/text.js'
import { useStore } from '../store.jsx'
import Speak from '../ui/Speak.jsx'

function End({ title, text, again }) {
  return (
    <div className="empty">
      <h1>{title}</h1>
      <p>{text}</p>
      <button onClick={again}>Jugar otra vez</button>
      <a className="button quiet" href="#/lecciones">Volver</a>
    </div>
  )
}
const NotEnough = () => <p className="empty">Guarda al menos 4 palabras con significados distintos para jugar. <a href="#/canciones">Ir a Canciones</a></p>

export function MatchGame() {
  const { words, touch } = useStore()
  const deal = () => {
    const pairs = quizFrom(words, 5).map((q) => q.word)
    return { pairs, right: shuffle(pairs) }
  }
  const [{ pairs, right }, setBoard] = useState(deal)
  const [chosen, setChosen] = useState(null)
  const [matched, setMatched] = useState([])
  const [misses, setMisses] = useState(0)

  if (!pairs.length) return <NotEnough />
  if (matched.length === pairs.length) {
    return <End title="Todas unidas" text={misses ? `Con ${misses} ${misses === 1 ? 'fallo' : 'fallos'}.` : 'Sin fallos.'} again={() => { setBoard(deal()); setMatched([]); setMisses(0) }} />
  }
  function pick(key) {
    if (!chosen) return
    if (chosen === key) {
      setMatched([...matched, key])
      if (matched.length + 1 === pairs.length) touch()
    } else setMisses(misses + 1)
    setChosen(null)
  }
  return (
    <>
      <h1>Parejas</h1>
      <p className="muted" role="status">Toca una palabra y luego su significado. Fallos: {misses}</p>
      <div className="match">
        <div className="stack">{pairs.map((w) => <button key={w.key} lang="en" className="option" disabled={matched.includes(w.key)} aria-pressed={chosen === w.key} onClick={() => setChosen(w.key)}>{w.text}</button>)}</div>
        <div className="stack">{right.map((w) => <button key={w.key} className="option" disabled={matched.includes(w.key)} onClick={() => pick(w.key)}>{w.meaning}</button>)}</div>
      </div>
    </>
  )
}

export function QuizGame({ listen }) {
  const { words, touch, setNotice } = useStore()
  const [quiz, setQuiz] = useState(() => quizFrom(words))
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const question = quiz[step]

  useEffect(() => {
    if (listen && question) speak(question.word.text).catch(() => setNotice('Tu teléfono no tiene una voz en inglés instalada.'))
  }, [listen, question, setNotice])

  if (!quiz.length) return <NotEnough />
  if (!question) return <End title={`${score} de ${quiz.length}`} text="Juego terminado." again={() => { setQuiz(quizFrom(words)); setStep(0); setScore(0) }} />

  function choose(option) {
    setPicked(option)
    if (option === question.word) setScore(score + 1)
  }
  function next() {
    if (step + 1 === quiz.length) touch()
    setPicked(null)
    setStep(step + 1)
  }
  return (
    <>
      <p className="muted">{step + 1} de {quiz.length}</p>
      <div className="row">
        <h1 lang="en">{listen && !picked ? '¿Qué oyes?' : question.word.text}</h1>
        <Speak text={question.word.text} />
      </div>
      <div className="stack">
        {question.options.map((o) => (
          <button key={o.key} disabled={Boolean(picked)} onClick={() => choose(o)}
            className={picked ? (o === question.word ? 'right option' : o === picked ? 'wrong option' : 'option') : 'option'}>{o.meaning}</button>
        ))}
      </div>
      {picked && <button onClick={next}>Continuar</button>}
    </>
  )
}
