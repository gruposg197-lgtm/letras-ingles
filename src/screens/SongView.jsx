import { useEffect, useMemo, useRef, useState } from 'react'
import { activeLine, findLyrics, guessSong } from '../lib/lyrics.js'
import { load, save } from '../lib/storage.js'
import { useStore } from '../store.jsx'
import Player from '../ui/Player.jsx'
import Tappable from '../ui/Tappable.jsx'
import { useVideo } from '../ui/useVideo.js'
import { knownSong, searchSongs } from './Songs.jsx'

export default function SongView({ id }) {
  const { addRecent, recent } = useStore()
  const { control, info, error, onInfo, onError, pauseForItem } = useVideo()
  const [prefs, setPrefs] = useState(() => load('letras', {})[id] ?? { offset: 0 })
  const [lyrics, setLyrics] = useState(null)
  const [lyricsError, setLyricsError] = useState('')
  const [active, setActive] = useState(-1)
  const [form, setForm] = useState(null)
  const box = useRef(null)
  const touchedAt = useRef(0)

  const song = useMemo(() => prefs.song ?? (info ? guessSong(info.title, info.channel) : null), [prefs.song, info])
  const duration = info?.duration ?? 0

  function otherVersion() {
    const known = info ?? knownSong(id) ?? recent.find((v) => v.id === id)
    if (!known) { location.hash = '#/canciones'; return }
    const { artist, title } = prefs.song ?? guessSong(known.title, known.channel)
    searchSongs(`${artist} ${title}`.trim())
  }

  function change(patch) {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    save('letras', { ...load('letras', {}), [id]: next })
  }

  useEffect(() => {
    if (info) addRecent({ id, title: info.title, channel: info.channel.replace(/ - Topic$/, '') })
  }, [id, info, addRecent])

  useEffect(() => {
    if (!song) return
    let live = true
    setLyricsError('')
    findLyrics({ ...song, duration }).then(
      (l) => live && setLyrics(l),
      (e) => live && setLyricsError(e instanceof TypeError ? 'No se pudo buscar la letra. Revisa tu internet.' : e.message),
    )
    return () => { live = false }
  }, [song, duration])

  useEffect(() => {
    if (lyrics?.status !== 'synced') return
    const timer = setInterval(() => {
      if (control.current) setActive(activeLine(lyrics.lines, control.current.time() + prefs.offset))
    }, 200)
    return () => clearInterval(timer)
  }, [lyrics, prefs.offset, control])

  useEffect(() => {
    const line = box.current?.children[active]
    if (!line || Date.now() - touchedAt.current < 4000) return
    box.current.scrollTo({ top: line.offsetTop - box.current.clientHeight / 2 + line.clientHeight / 2, behavior: 'smooth' })
  }, [active])

  const context = useMemo(() => lyrics?.lines.map((l) => l.text).join('\n') ?? '', [lyrics])
  const source = lyrics?.title ? `Canción: ${lyrics.title}, de ${lyrics.artist}` : ''
  const synced = lyrics?.status === 'synced'
  const seekTo = (index) => { control.current?.seek(lyrics.lines[index].time - prefs.offset); control.current?.play() }

  function searchManually(e) {
    e.preventDefault()
    setLyrics(null)
    setForm(null)
    change({ song: { artist: form.artist.trim(), title: form.title.trim() }, offset: 0 })
  }

  return (
    <div className="song">
      <Player videoId={id} control={control} onInfo={onInfo} onError={onError} />
      {error && <><p role="alert">{error}</p><button onClick={otherVersion}>Buscar otra versión</button></>}
      {synced && (
        <div className="row controls">
          <button onClick={() => active >= 0 && seekTo(active)} disabled={active < 0}>Repetir línea</button>
          <button className="quiet" aria-label="Atrasar la letra medio segundo" onClick={() => change({ offset: prefs.offset - 0.5 })}>−</button>
          <span className="muted">Letra {prefs.offset > 0 ? '+' : ''}{prefs.offset} s</span>
          <button className="quiet" aria-label="Adelantar la letra medio segundo" onClick={() => change({ offset: prefs.offset + 0.5 })}>+</button>
        </div>
      )}
      {!lyrics && !lyricsError && !error && <p role="status" className="muted">Buscando la letra…</p>}
      {lyricsError && <p role="alert">{lyricsError}</p>}
      {lyrics?.status === 'none' && <p className="empty">No encontré la letra de esta canción.</p>}
      {lyrics?.status === 'plain' && <p className="muted">Esta letra no tiene tiempos, así que no avanza sola.</p>}
      {lyrics?.farApart && <p className="muted">La letra parece de otra versión. Ajústala con − y +.</p>}
      {lyrics?.lines.length > 0 && (
        <div className={synced ? 'lyrics synced' : 'lyrics'} ref={box} onTouchMove={() => { touchedAt.current = Date.now() }}>
          {lyrics.lines.map((l, i) => (l.text
            ? <Tappable keepAbove key={i} text={l.text} source={source} context={context} onSelect={pauseForItem} className={i === active ? 'now' : ''} />
            : <p key={i} className="gap" />))}
        </div>
      )}
      {(info || lyricsError) && (form ? (
        <form className="stack" onSubmit={searchManually}>
          <input aria-label="Artista" placeholder="Artista" value={form.artist} onChange={(e) => setForm({ ...form, artist: e.target.value })} />
          <input aria-label="Canción" placeholder="Canción" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <button>Buscar esta letra</button>
        </form>
      ) : <button className="quiet" onClick={() => setForm(song ?? { artist: '', title: '' })}>¿No es la letra? Buscar otra</button>)}
      {lyrics && lyrics.status !== 'none' && <p className="muted small">Letra de LRCLIB</p>}
    </div>
  )
}
