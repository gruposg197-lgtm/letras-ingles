import { useState } from 'react'
import Player from '../ui/Player.jsx'
import Tappable from '../ui/Tappable.jsx'
import { useVideo } from '../ui/useVideo.js'

export default function ClipView({ id }) {
  const { control, info, error, onInfo, onError, pauseForItem } = useVideo()
  const [phrase, setPhrase] = useState('')
  const [phrases, setPhrases] = useState([])

  function add(e) {
    e.preventDefault()
    if (!phrase.trim()) return
    setPhrases([phrase.trim(), ...phrases])
    setPhrase('')
  }
  return (
    <>
      <Player videoId={id} captions control={control} onInfo={onInfo} onError={onError} />
      {error && <p role="alert">{error} <a href="#/clips">Buscar otra escena</a></p>}
      {info && <h2>{info.title}</h2>}
      <button onClick={() => { control.current?.seek(control.current.time() - 5); control.current?.play() }}>Repetir 5 segundos</button>
      <form className="stack" onSubmit={add}>
        <label htmlFor="frase">Escribe la frase que oyes o lees</label>
        <input id="frase" lang="en" autoCapitalize="sentences" value={phrase} onFocus={() => control.current?.pause()} onChange={(e) => setPhrase(e.target.value)} />
        <button>Agregar</button>
      </form>
      {phrases.length > 0
        ? <><p className="muted">Toca una palabra o arrastra sobre varias.</p>{phrases.map((p, i) => <Tappable keepAbove key={phrases.length - i} className="phrase" text={p} source={`Video: ${info?.title ?? ''}`} context={[...phrases].reverse().join('\n')} onSelect={pauseForItem} />)}</>
        : <p className="muted">YouTube no permite tocar sus subtítulos desde otra app. Escribir la frase, además, entrena el oído.</p>}
    </>
  )
}
