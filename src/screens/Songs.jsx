import { useEffect, useState } from 'react'
import { AuthNeeded, parseVideoId } from '../lib/youtube.js'
import { useStore } from '../store.jsx'
import VideoList from '../ui/VideoList.jsx'

// Se conserva al volver de una canción.
let last = { view: 'recientes', query: '', videos: [], playlists: null }

let pending = false
// Abre Canciones con una búsqueda ya hecha.
export function searchSongs(query) {
  last = { ...last, query }
  pending = true
  location.hash = '#/canciones'
}
export const knownSong = (id) => last.videos.find((v) => v.id === id)

export default function Songs() {
  const { youtube, recent, settings, signIn } = useStore()
  const [state, setState] = useState(last)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const update = (patch) => setState((s) => (last = { ...s, ...patch }))

  async function run(action) {
    setBusy(true)
    setError(null)
    try { await action() } catch (e) { setError(e) } finally { setBusy(false) }
  }
  const find = () => run(async () => update({ view: 'busqueda', videos: await youtube.searchSongs(state.query.trim()) }))
  useEffect(() => {
    if (!pending) return
    pending = false
    find()
    // Solo al abrir la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function search(e) {
    e.preventDefault()
    const id = parseVideoId(state.query)
    if (id) location.hash = `#/canciones/${id}`
    else if (state.query.trim()) find()
  }
  const openLibrary = () => {
    update({ view: 'biblioteca' })
    if (settings.google) run(async () => update({ playlists: await youtube.playlists() }))
  }
  const openList = (title, loader) => run(async () => update({ view: 'lista', listTitle: title, videos: await loader() }))

  return (
    <>
      <h1>Canciones</h1>
      <form className="search" onSubmit={search}>
        <input aria-label="Buscar canción" placeholder="Canción, artista o enlace" value={state.query} onChange={(e) => update({ query: e.target.value })} enterKeyHint="search" />
        <button disabled={busy}>Buscar</button>
      </form>
      <a className="link daily-link" href="#/palabras">Ver las 3 frases de hoy</a>
      <div className="chips">
        <button aria-pressed={state.view === 'recientes'} onClick={() => update({ view: 'recientes' })}>Recientes</button>
        <button aria-pressed={['biblioteca', 'lista'].includes(state.view)} onClick={openLibrary}>Mi biblioteca</button>
      </div>
      {busy && <p role="status" className="muted">Cargando…</p>}
      {error && <p role="alert">{error.message} {error instanceof AuthNeeded && <a href="#/ajustes">Ir a Ajustes</a>}</p>}

      {state.view === 'recientes' && (recent.length
        ? <VideoList videos={recent} base="canciones" />
        : <p className="empty">Busca una canción o pega un enlace de YouTube Music para empezar.</p>)}
      {state.view === 'busqueda' && !busy && !error && (state.videos.length ? <VideoList videos={state.videos} base="canciones" /> : <p className="empty">No encontré canciones con ese nombre.</p>)}
      {state.view === 'biblioteca' && !settings.google && (
        <div className="empty">
          <p>Inicia sesión para ver tus listas y tus "Me gusta".</p>
          <button onClick={() => run(async () => { await signIn(); })}>Iniciar sesión con Google</button>
        </div>
      )}
      {state.view === 'biblioteca' && settings.google && (
        <ul className="list">
          <li><button className="entry" onClick={() => openList('Me gusta', youtube.likedSongs)}><strong>Me gusta</strong><small>Solo música</small></button></li>
          {!state.playlists && !busy && !error && <li><button className="entry" onClick={openLibrary}><strong>Ver mis listas</strong></button></li>}
          {state.playlists?.map((p) => (
            <li key={p.id}><button className="entry" onClick={() => openList(p.title, () => youtube.playlist(p.id))}><strong>{p.title}</strong><small>{p.count} canciones</small></button></li>
          ))}
        </ul>
      )}
      {state.view === 'lista' && !busy && !error && (
        <>
          <h2>{state.listTitle}</h2>
          {state.videos.length >= 200 && <p className="muted">Se muestran las primeras {state.videos.length}.</p>}
          {state.videos.length ? <VideoList videos={state.videos} base="canciones" /> : <p className="empty">Aquí no hay canciones.</p>}
        </>
      )}
    </>
  )
}
