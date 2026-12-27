import { useEffect, useState } from 'react'
import { hasWord } from '../lib/srs.js'
import { useStore } from '../store.jsx'
import Icon from './Icon.jsx'
import Speak from './Speak.jsx'

export default function ExplainSheet({ item }) {
  const { explainItem, setItem, saveWord, words } = useStore()
  const [answer, setAnswer] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    setError('')
    explainItem(item).then((a) => live && setAnswer(a), (e) => live && setError(e.message))
    return () => { live = false }
  }, [item, attempt, explainItem])

  const saved = Boolean(answer) && hasWord(words, item.selection, answer.meaning)
  return (
    <section className="sheet" role="dialog" aria-label="Significado">
      <div className="sheet-head">
        <h2 lang="en">{item.selection}</h2>
        <Speak text={item.selection} />
        <button className="icon-button" aria-label="Cerrar" onClick={() => setItem(null)}><Icon name="borrar" /></button>
      </div>
      {!answer && !error && <p role="status" className="muted">Buscando el significado…</p>}
      {error && (
        <>
          <p role="alert">{error}</p>
          <div className="row">
            <button onClick={() => setAttempt(attempt + 1)}>Reintentar</button>
            <a className="button quiet" href="#/ajustes">Ajustes</a>
          </div>
        </>
      )}
      {answer && (
        <>
          <p className="meaning">{answer.meaning}</p>
          <p>{answer.why}</p>
          <p className="muted" lang="en">{answer.example}</p>
          <button disabled={saved} onClick={() => saveWord({ text: item.selection, meaning: answer.meaning, why: answer.why, line: item.excerpt, source: item.source })}>
            {saved ? 'Guardada en Palabras' : 'Guardar'}
          </button>
        </>
      )}
    </section>
  )
}
