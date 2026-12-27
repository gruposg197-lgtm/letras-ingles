import { useEffect, useRef, useState } from 'react'
import { BOOKS, openBook, PAGE_SIZE } from '../lib/books.js'
import { speak, stopSpeaking } from '../lib/speech.js'
import { load, save } from '../lib/storage.js'
import { useStore } from '../store.jsx'
import Goal from '../ui/Goal.jsx'
import Tappable from '../ui/Tappable.jsx'
import { useReadingGoal } from '../ui/useReadingGoal.js'

export default function BookView({ id }) {
  const book = BOOKS.find((b) => String(b.id) === id)
  const { setItem, setNotice } = useStore()
  const [paragraphs, setParagraphs] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(() => load('lectura', {})[id] ?? 0)
  const [reading, setReading] = useState(-1)
  const run = useRef(0)
  const seconds = useReadingGoal(Boolean(paragraphs), reading >= 0)

  useEffect(() => {
    if (!book) return
    let live = true
    setError('')
    openBook(book.id).then((p) => live && setParagraphs(p), (e) => live && setError(e.message))
    return () => { live = false }
  }, [book, attempt])
  useEffect(() => () => { run.current++; stopSpeaking() }, [])

  if (!book) return <p className="empty">No encontré ese libro. <a href="#/libros">Ver libros</a></p>
  if (error) return <><p role="alert">{error}</p><button onClick={() => setAttempt(attempt + 1)}>Reintentar</button></>
  if (!paragraphs) return <p role="status" className="muted">Descargando el libro…</p>

  const pages = Math.ceil(paragraphs.length / PAGE_SIZE)
  const current = Math.min(page, pages - 1)
  const first = current * PAGE_SIZE
  const visible = paragraphs.slice(first, first + PAGE_SIZE)

  function stop() {
    run.current++
    setReading(-1)
    stopSpeaking()
  }
  function go(next) {
    stop()
    setItem(null)
    setPage(next)
    save('lectura', { ...load('lectura', {}), [id]: next })
    window.scrollTo(0, 0)
  }
  async function listen(from) {
    const turn = ++run.current
    try {
      for (let i = from; i < visible.length && run.current === turn; i++) {
        setReading(i)
        await speak(visible[i])
      }
    } catch {
      if (run.current === turn) setNotice('Tu teléfono no tiene una voz en inglés instalada.')
    }
    if (run.current === turn) setReading(-1)
  }
  return (
    <>
      <h1 lang="en">{book.title}</h1>
      <Goal seconds={seconds} />
      <div className="row controls">
        {reading >= 0 ? <button onClick={stop}>Detener la voz</button> : <button onClick={() => listen(0)}>Escuchar esta página</button>}
      </div>
      <article className="reading">
        {visible.map((p, i) => (
          <Tappable markLearning key={first + i} text={p} source={`Libro: ${book.title}, de ${book.author}`} context={paragraphs.slice(Math.max(0, first + i - 2), first + i + 2).join('\n\n')} className={i === reading ? 'now' : ''} onSelect={stop} />
        ))}
      </article>
      <div className="row pager">
        <button disabled={current === 0} onClick={() => go(current - 1)}>Anterior</button>
        <span>{current + 1} de {pages}</span>
        <button disabled={current >= pages - 1} onClick={() => go(current + 1)}>Siguiente</button>
      </div>
      <label className="stack">Ir a otra página
        <input type="range" min="1" max={pages} defaultValue={current + 1} key={current} onPointerUp={(e) => go(Number(e.currentTarget.value) - 1)} />
      </label>
    </>
  )
}
