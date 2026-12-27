import { useState } from 'react'
import { dueWords } from '../lib/srs.js'
import { useStore } from '../store.jsx'
import DailyPhrases from '../ui/DailyPhrases.jsx'
import Icon from '../ui/Icon.jsx'
import Pronunciation from '../ui/Pronunciation.jsx'
import Speak from '../ui/Speak.jsx'

export default function Words() {
  const { words, reviewWord, removeWord } = useStore()
  const [reviewing, setReviewing] = useState(false)
  const [open, setOpen] = useState(false)
  const due = dueWords(words)
  const card = due[0]

  if (reviewing && card) {
    const answer = (knew) => { setOpen(false); reviewWord(card.key, knew) }
    return (
      <>
        <p className="muted">Quedan {due.length}</p>
        <div className="card">
          <div className="row"><h1 lang="en">{card.text}</h1><Speak text={card.text} /></div>
          <Pronunciation say={card.say} ipa={card.ipa} />
          <p lang="en" className="muted">{card.line}</p>
          {open && <><p className="meaning">{card.meaning}</p><p>{card.why}</p><small>{card.source}</small></>}
        </div>
        {open
          ? <div className="row"><button className="quiet" onClick={() => answer(false)}>No la sabía</button><button onClick={() => answer(true)}>La sabía</button></div>
          : <button onClick={() => setOpen(true)}>Ver significado</button>}
        <button className="quiet" onClick={() => { setReviewing(false); setOpen(false) }}>Terminar por ahora</button>
      </>
    )
  }
  return (
    <>
      <h1>Palabras</h1>
      {words.length === 0 && <p className="empty">Toca una palabra en una canción, un libro o una lección y guárdala. Aparecerá aquí para repasarla.</p>}
      {words.length > 0 && (due.length
        ? <button onClick={() => setReviewing(true)}>Repasar {due.length} {due.length === 1 ? 'palabra' : 'palabras'}</button>
        : <p className="muted">Estás al día. La próxima vuelve el {new Date(Math.min(...words.map((w) => w.due))).toLocaleDateString('es')}.</p>)}
      <DailyPhrases />
      {words.length > 0 && <h2>Guardadas</h2>}
      <ul className="list">
        {words.map((w) => (
          <li key={w.key} className="with-action">
            <div className="entry"><strong lang="en">{w.text}</strong><Pronunciation say={w.say} /><span>{w.meaning}</span><small>{w.source}</small></div>
            <Speak text={w.text} />
            <button className="icon-button" aria-label={`Borrar ${w.text}`} onClick={() => removeWord(w.key)}><Icon name="borrar" /></button>
          </li>
        ))}
      </ul>
    </>
  )
}
