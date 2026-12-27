import { useState } from 'react'
import { phrasesFor } from '../lib/phrases.js'
import { hasWord } from '../lib/srs.js'
import { useStore } from '../store.jsx'
import Pronunciation from './Pronunciation.jsx'
import Speak from './Speak.jsx'

export default function DailyPhrases() {
  const { words, saveWord } = useStore()
  const [open, setOpen] = useState([])
  return (
    <section className="daily">
      <h2>Frases de hoy</h2>
      <p className="muted">Escucha, repite en voz alta y piensa qué significa antes de mirar.</p>
      <ul className="list">
        {phrasesFor().map((p) => {
          const saved = hasWord(words, p.text, p.meaning)
          return (
            <li key={p.text}>
              <div className="with-action">
                <div className="entry"><strong lang="en">{p.text}</strong><Pronunciation say={p.say} /><small lang="en">{p.line}</small></div>
                <Speak text={p.line} />
              </div>
              {open.includes(p.text) && <p className="daily-meaning">{p.meaning}</p>}
              <div className="row">
                {!open.includes(p.text) && <button className="quiet" onClick={() => setOpen([...open, p.text])}>Ver significado</button>}
                <button disabled={saved} onClick={() => saveWord({ ...p, ipa: '', why: '', source: 'Frase del día' })}>{saved ? 'Memorizando' : 'Memorizar'}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
