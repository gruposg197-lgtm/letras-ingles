import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { hasWord } from '../lib/srs.js'
import { useStore } from '../store.jsx'
import Icon from './Icon.jsx'
import Pronunciation from './Pronunciation.jsx'
import Speak from './Speak.jsx'

const ROOM = 300
const MARGIN = 12

// Decide si la tarjeta va debajo o encima de lo tocado, en coordenadas de la página.
function place({ top, bottom, x, keepAbove }) {
  const header = document.querySelector('.top').getBoundingClientRect().bottom
  const footer = document.querySelector('.tabs').getBoundingClientRect().top
  const below = footer - bottom - MARGIN
  const above = top - header - MARGIN
  const width = Math.min(340, innerWidth - MARGIN * 2)
  const left = Math.max(MARGIN, Math.min(x - width / 2, innerWidth - width - MARGIN))
  if (below < ROOM && above >= ROOM && !keepAbove) {
    return { style: { left, width, top: scrollY + top - 8, maxHeight: above, transform: 'translateY(-100%)' }, scroll: 0 }
  }
  return { style: { left, width, top: scrollY + bottom + 8, maxHeight: Math.max(below, ROOM) }, scroll: Math.max(0, ROOM - below) }
}

export default function ExplainCard({ item }) {
  const { explainItem, setItem, saveWord, knowWord, words } = useStore()
  const [answer, setAnswer] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [more, setMore] = useState(false)
  const [style, setStyle] = useState(null)
  const box = useRef(null)

  useLayoutEffect(() => {
    const next = place(item.anchor)
    setStyle(next.style)
    if (next.scroll) scrollBy({ top: next.scroll, behavior: 'smooth' })
  }, [item.anchor])

  useEffect(() => {
    let live = true
    setError('')
    explainItem(item).then((a) => live && setAnswer(a), (e) => live && setError(e.message))
    return () => { live = false }
  }, [item, attempt, explainItem])

  // Tocar fuera cierra; tocar otro texto abre su propia tarjeta.
  useEffect(() => {
    // composedPath incluye también los botones que desaparecen al tocarlos, como "Ver más".
    const outside = (e) => { if (!e.composedPath().includes(box.current) && !e.target.closest('.tappable, .tabs, .top')) setItem(null) }
    document.addEventListener('click', outside)
    return () => document.removeEventListener('click', outside)
  }, [setItem])

  const saved = Boolean(answer) && hasWord(words, item.selection, answer.meaning)
  function learn() {
    saveWord({ text: item.selection, say: answer.say ?? '', ipa: answer.ipa ?? '', meaning: answer.meaning, why: answer.why, line: item.excerpt, source: item.source })
    setItem(null)
  }
  return (
    <section ref={box} className="explain" style={style ?? { visibility: 'hidden' }} role="dialog" aria-label="Significado">
      <div className="explain-head">
        <Speak text={item.selection} />
        <div>
          <h2 lang="en">{item.selection}</h2>
          <Pronunciation say={answer?.say} ipa={answer?.ipa} />
        </div>
        <button className="icon-button" aria-label="Cerrar" onClick={() => setItem(null)}><Icon name="borrar" /></button>
      </div>
      {!answer && !error && <p role="status" className="muted body">Buscando el significado…</p>}
      {error && (
        <div className="body stack">
          <p role="alert">{error}</p>
          <div className="row">
            <button onClick={() => setAttempt(attempt + 1)}>Reintentar</button>
            <a className="button quiet" href="#/ajustes">Ajustes</a>
          </div>
        </div>
      )}
      {answer && (
        <>
          <div className="body">
            <p className="meaning">{answer.meaning}</p>
            {more
              ? <><p>{answer.why}</p><p className="muted" lang="en">{answer.example}</p></>
              : <button className="link" onClick={() => setMore(true)}>Ver más</button>}
          </div>
          <div className="choices">
            <button className="quiet" onClick={() => { knowWord(item.selection); setItem(null) }}>Ya la sé</button>
            <button disabled={saved} onClick={learn}>{saved ? 'Aprendiendo' : 'Aprender'}</button>
          </div>
        </>
      )}
    </section>
  )
}
