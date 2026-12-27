import { GOAL_SECONDS } from '../lib/reading.js'

export default function Goal({ seconds }) {
  const minutes = Math.min(10, Math.floor(seconds / 60))
  return (
    <div className="goal">
      <span>{seconds >= GOAL_SECONDS ? 'Meta de hoy cumplida' : `Hoy: ${minutes} de 10 min`}</span>
      <progress aria-label="Lectura de hoy" max={GOAL_SECONDS} value={Math.min(seconds, GOAL_SECONDS)} />
    </div>
  )
}
