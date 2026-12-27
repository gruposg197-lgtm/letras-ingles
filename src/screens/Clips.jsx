import { useState } from 'react'
import { AuthNeeded, parseVideoId } from '../lib/youtube.js'
import { useStore } from '../store.jsx'
import VideoList from '../ui/VideoList.jsx'

const IDEAS = [['Restaurante', 'ordering food restaurant movie'], ['Entrevista de trabajo', 'job interview movie'], ['Discusión', 'argument movie'], ['Primera cita', 'first date movie'], ['Médico', 'doctor hospital tv show'], ['Comedia', 'funny sitcom']]
let last = { query: '', videos: null }

export default function Clips() {
  const { youtube } = useStore()
  const [state, setState] = useState(last)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const update = (patch) => setState((s) => (last = { ...s, ...patch }))

  async function find(query) {
    setBusy(true)
    setError(null)
    try { update({ videos: await youtube.searchClips(query) }) } catch (e) { setError(e) } finally { setBusy(false) }
  }
  function submit(e) {
    e.preventDefault()
    const id = parseVideoId(state.query)
    if (id) location.hash = `#/clips/${id}`
    else if (state.query.trim()) find(state.query.trim())
  }
  return (
    <>
      <h1>Clips</h1>
      <p className="muted">Escenas cortas con subtítulos en inglés.</p>
      <form className="search" onSubmit={submit}>
        <input aria-label="Buscar escena" placeholder="Película, serie o enlace" value={state.query} onChange={(e) => update({ query: e.target.value })} enterKeyHint="search" />
        <button disabled={busy}>Buscar</button>
      </form>
      <div className="chips">
        {IDEAS.map(([label, q]) => <button key={q} disabled={busy} onClick={() => find(q)}>{label}</button>)}
      </div>
      {busy && <p role="status" className="muted">Cargando…</p>}
      {error && <p role="alert">{error.message} {error instanceof AuthNeeded && <a href="#/ajustes">Ir a Ajustes</a>}</p>}
      {!busy && !error && state.videos && (state.videos.length ? <VideoList videos={state.videos} base="clips" /> : <p className="empty">No encontré escenas. Prueba con otras palabras.</p>)}
    </>
  )
}
