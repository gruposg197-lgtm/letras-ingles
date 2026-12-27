import { useCallback, useEffect, useRef, useState } from 'react'
import { playerErrorText } from '../lib/youtube.js'
import { useStore } from '../store.jsx'

// Une el reproductor con la hoja de significado: pausa al tocar y sigue al cerrar.
export function useVideo() {
  const { item } = useStore()
  const control = useRef(null)
  const resume = useRef(false)
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')

  const onInfo = useCallback((next) => {
    setError('')
    setInfo((old) => (old && old.title === next.title && old.duration === next.duration ? old : next))
  }, [])
  const onError = useCallback((e) => setError(e.message ?? playerErrorText(e.code)), [])
  const pauseForItem = useCallback(() => {
    if (control.current?.playing()) {
      resume.current = true
      control.current.pause()
    }
  }, [])
  useEffect(() => {
    if (!item && resume.current) {
      resume.current = false
      control.current?.play()
    }
  }, [item])

  return { control, info, error, onInfo, onError, pauseForItem }
}
