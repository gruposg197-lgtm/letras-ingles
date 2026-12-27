import { useEffect, useRef, useState } from 'react'
import { addReading, GOAL_SECONDS, readToday } from '../lib/reading.js'
import { load, save } from '../lib/storage.js'
import { useStore } from '../store.jsx'

const STEP = 5
const IDLE = 120_000

// Cuenta el tiempo de lectura de hoy mientras el libro está a la vista y en uso.
export function useReadingGoal(active, listening) {
  const { touch, setNotice } = useStore()
  const [seconds, setSeconds] = useState(() => readToday(load('meta-lectura', null)))
  const lastUse = useRef(Date.now())
  useEffect(() => {
    if (!active) return
    const used = () => { lastUse.current = Date.now() }
    used()
    const events = ['pointerdown', 'scroll']
    events.forEach((e) => addEventListener(e, used, { passive: true }))
    const timer = setInterval(() => {
      if (document.hidden || (!listening && Date.now() - lastUse.current > IDLE)) return
      const before = load('meta-lectura', null)
      const next = addReading(before, STEP)
      save('meta-lectura', next)
      setSeconds(next.seconds)
      if (readToday(before) < GOAL_SECONDS && next.seconds >= GOAL_SECONDS) {
        touch()
        setNotice('Cumpliste tus 10 minutos de lectura de hoy.')
      }
    }, STEP * 1000)
    return () => {
      clearInterval(timer)
      events.forEach((e) => removeEventListener(e, used))
    }
  }, [active, listening, touch, setNotice])
  return seconds
}
