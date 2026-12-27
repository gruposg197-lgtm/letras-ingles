import { useEffect, useRef, useState } from 'react'
import { App as Native } from '@capacitor/app'
import { StoreProvider, useStore } from './store.jsx'
import { dueWords } from './lib/srs.js'
import { stopSpeaking } from './lib/speech.js'
import ExplainCard from './ui/ExplainCard.jsx'
import Icon from './ui/Icon.jsx'
import Books from './screens/Books.jsx'
import BookView from './screens/BookView.jsx'
import Clips from './screens/Clips.jsx'
import ClipView from './screens/ClipView.jsx'
import Lessons from './screens/Lessons.jsx'
import LessonView from './screens/LessonView.jsx'
import Settings from './screens/Settings.jsx'
import Songs from './screens/Songs.jsx'
import SongView from './screens/SongView.jsx'
import Words from './screens/Words.jsx'

const TABS = [['canciones', 'Canciones'], ['clips', 'Clips'], ['libros', 'Libros'], ['lecciones', 'Lecciones'], ['palabras', 'Palabras']]
const SCREENS = { canciones: [Songs, SongView], clips: [Clips, ClipView], libros: [Books, BookView], lecciones: [Lessons, LessonView], palabras: [Words], ajustes: [Settings] }

function readRoute() {
  const [tab, id] = location.hash.replace(/^#\//, '').split('/')
  return SCREENS[tab] ? { tab, id } : { tab: 'canciones' }
}

function Shell() {
  const [route, setRoute] = useState(readRoute)
  const { item, setItem, streak, words, notice } = useStore()

  useEffect(() => {
    const onChange = () => {
      setItem(null)
      stopSpeaking()
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [setItem])

  // Botón Atrás de Android: cierra la tarjeta, vuelve a la pantalla anterior o sale.
  const sheetOpen = useRef(false)
  useEffect(() => { sheetOpen.current = Boolean(item) }, [item])
  useEffect(() => {
    const listener = Native.addListener('backButton', ({ canGoBack }) => {
      if (sheetOpen.current) setItem(null)
      else if (canGoBack) history.back()
      else Native.exitApp()
    })
    return () => { listener.then((l) => l.remove()) }
  }, [setItem])

  const [List, Detail] = SCREENS[route.tab]
  const due = dueWords(words).length
  return (
    <>
      <header className="top">
        <strong className="brand">Letras Inglés</strong>
        <span className="streak" aria-label={`Racha de ${streak} ${streak === 1 ? 'día' : 'días'}`}>Racha {streak}</span>
        <a href="#/ajustes" aria-label="Ajustes" className="icon-link"><Icon name="ajustes" /></a>
      </header>
      <main className={item ? 'screen with-sheet' : 'screen'}>
        {route.id && Detail ? <Detail key={route.id} id={route.id} /> : <List />}
      </main>
      {notice && <p className="notice" role="alert">{notice}</p>}
      <nav className="tabs">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#/${id}`} aria-current={route.tab === id ? 'page' : undefined}>
            <Icon name={id} />
            {label}
            {id === 'palabras' && due > 0 && <b className="badge">{due}</b>}
          </a>
        ))}
      </nav>
      {item && <ExplainCard key={`${item.owner}|${item.anchor.x}|${item.anchor.top}|${item.selection}`} item={item} />}
    </>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
