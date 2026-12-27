import { useState } from 'react'
import { makeLesson } from '../lib/claude.js'
import { LEVELS, TOPICS } from '../lib/lessons.js'
import { useStore } from '../store.jsx'
import Icon from '../ui/Icon.jsx'

const GAMES = [['parejas', 'Parejas', 'Une cada palabra con su significado'], ['elige', 'Elige', 'Marca el significado correcto'], ['escucha', 'Escucha', 'Reconoce la palabra de oído']]

export default function Lessons() {
  const { settings, setSettings, lessons, setLessons, words } = useStore()
  const [topic, setTopic] = useState(TOPICS[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const level = settings.level ?? 'A2'
  const playable = words.length >= 4

  async function create() {
    setBusy(true)
    setError('')
    try {
      const lesson = await makeLesson({ apiKey: settings.claudeKey.trim(), model: settings.model }, { level, topic })
      const id = String(Date.now())
      setLessons((l) => [{ ...lesson, id }, ...l].slice(0, 30))
      if (location.hash === '#/lecciones') location.hash = `#/lecciones/${id}`
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h1>Lecciones</h1>
      <section className="stack">
        <div className="chips" role="group" aria-label="Tu nivel">
          {LEVELS.map((l) => <button key={l} aria-pressed={l === level} onClick={() => setSettings((s) => ({ ...s, level: l }))}>{l}</button>)}
        </div>
        <label className="stack">Tema
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <button onClick={create} disabled={busy}>{busy ? 'Creando la lección…' : 'Crear lección'}</button>
        {error && <p role="alert">{error}</p>}
      </section>

      <h2>Juegos con tus palabras</h2>
      {!playable && <p className="muted">Guarda al menos 4 palabras para jugar. Llevas {words.length}.</p>}
      <ul className="list">
        {GAMES.map(([id, name, about]) => (
          <li key={id}>{playable
            ? <a className="entry" href={`#/lecciones/${id}`}><strong>{name}</strong><small>{about}</small></a>
            : <span className="entry off"><strong>{name}</strong><small>{about}</small></span>}</li>
        ))}
      </ul>

      {lessons.length > 0 && (
        <>
          <h2>Tus lecciones</h2>
          <ul className="list">
            {lessons.map((l) => (
              <li key={l.id} className="with-action">
                <a className="entry" href={`#/lecciones/${l.id}`}><strong>{l.title}</strong><small>{l.level}, {l.topic}{l.score !== undefined && `, ${l.score} de ${l.exercises.length}`}</small></a>
                <button className="icon-button" aria-label={`Borrar ${l.title}`} onClick={() => setLessons((all) => all.filter((x) => x.id !== l.id))}><Icon name="borrar" /></button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
