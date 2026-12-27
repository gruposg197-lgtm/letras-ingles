import { useCallback, useRef, useState } from 'react'
import Player from './Player.jsx'
import { signIn } from './lib/googleAuth.js'
import { findLyrics } from './lib/lyrics.js'
import { fetchLikedMusic, parseVideoId, playerErrorText } from './lib/youtube.js'

const LYRICS_TEXT = {
  synced: '✅ Hay letra sincronizada',
  plain: '⚠️ Solo hay letra fija, sin sincronizar',
  none: '❌ No se encontró la letra',
}

export default function App() {
  const [videoId, setVideoId] = useState('fJ9rUzIMcZQ')
  const [link, setLink] = useState('')
  const [videoMsg, setVideoMsg] = useState('Toca el video para reproducirlo.')
  const [song, setSong] = useState({ artist: '', title: '' })
  const [lyrics, setLyrics] = useState(null)
  const [lyricsMsg, setLyricsMsg] = useState('')
  const [token, setToken] = useState(null)
  const [authMsg, setAuthMsg] = useState('')
  const [likes, setLikes] = useState(null)
  const [likesMsg, setLikesMsg] = useState('')
  const top = useRef(null)

  const onStatus = useCallback((s) => {
    if (s.playing) setVideoMsg('✅ El video está sonando')
    else setVideoMsg('❌ ' + (s.message ?? playerErrorText(s.errorCode)))
  }, [])

  function play(id) {
    setVideoMsg('Toca el video para reproducirlo.')
    setVideoId(id)
    top.current.scrollIntoView({ behavior: 'smooth' })
  }

  function openLink(e) {
    e.preventDefault()
    const id = parseVideoId(link)
    if (id) play(id)
    else setVideoMsg('❌ Ese texto no es un enlace de YouTube.')
  }

  async function searchLyrics(e) {
    e.preventDefault()
    setLyrics(null)
    setLyricsMsg('Buscando…')
    try {
      const found = await findLyrics(song)
      setLyrics(found)
      setLyricsMsg(LYRICS_TEXT[found.status])
    } catch (err) {
      setLyricsMsg('❌ ' + err.message)
    }
  }

  async function login() {
    setAuthMsg('Conectando…')
    try {
      setToken(await signIn())
      setAuthMsg('✅ Sesión iniciada')
    } catch (err) {
      setAuthMsg('❌ ' + err.message)
    }
  }

  async function loadLikes() {
    setLikesMsg('Cargando…')
    try {
      const found = await fetchLikedMusic(token)
      setLikes(found.music)
      setLikesMsg(`${found.music.length ? '✅' : '⚠️'} ${found.music.length} canciones entre tus ${found.total} "Me gusta" más recientes`)
    } catch (err) {
      setLikesMsg('❌ ' + err.message)
    }
  }

  return (
    <main ref={top}>
      <h1>Letras Inglés <small>prueba</small></h1>

      <section>
        <h2>1. Video</h2>
        <Player videoId={videoId} onStatus={onStatus} />
        <p role="status">{videoMsg}</p>
        <form onSubmit={openLink}>
          <input aria-label="Enlace de YouTube" placeholder="Pega un enlace de YouTube Music" value={link} onChange={(e) => setLink(e.target.value)} />
          <button>Abrir</button>
        </form>
      </section>

      <section>
        <h2>2. Letra</h2>
        <form onSubmit={searchLyrics}>
          <input aria-label="Artista" placeholder="Artista" required value={song.artist} onChange={(e) => setSong({ ...song, artist: e.target.value })} />
          <input aria-label="Canción" placeholder="Canción" required value={song.title} onChange={(e) => setSong({ ...song, title: e.target.value })} />
          <button>Buscar letra</button>
        </form>
        <p role="status">{lyricsMsg}</p>
        {lyrics?.text && <><strong>{lyrics.title} · {lyrics.artist}</strong><pre>{lyrics.text}</pre></>}
      </section>

      <section>
        <h2>3. Cuenta de Google</h2>
        <button onClick={login}>Iniciar sesión</button>
        <p role="status">{authMsg}</p>
      </section>

      <section>
        <h2>4. Mis "Me gusta"</h2>
        <button onClick={loadLikes} disabled={!token}>Ver mis canciones</button>
        <p role="status">{token ? likesMsg : 'Primero inicia sesión.'}</p>
        <ul>
          {likes?.map((v) => (
            <li key={v.id}><button className="song" onClick={() => play(v.id)}>{v.title}<small>{v.channel}</small></button></li>
          ))}
        </ul>
      </section>
    </main>
  )
}
