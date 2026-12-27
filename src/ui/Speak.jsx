import { speak } from '../lib/speech.js'
import { useStore } from '../store.jsx'
import Icon from './Icon.jsx'

export default function Speak({ text }) {
  const { setNotice } = useStore()
  const play = () => speak(text).catch(() => setNotice('Tu teléfono no tiene una voz en inglés instalada.'))
  return <button type="button" className="icon-button" aria-label={`Escuchar: ${text.slice(0, 60)}`} onClick={play}><Icon name="voz" /></button>
}
