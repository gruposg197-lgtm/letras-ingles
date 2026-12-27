import { dayId } from './srs.js'

export const GOAL_SECONDS = 600

export const readToday = (state, now = new Date()) =>
  (state?.day === dayId(now) && Number.isFinite(state.seconds) ? state.seconds : 0)

export const addReading = (state, seconds, now = new Date()) => ({ day: dayId(now), seconds: readToday(state, now) + seconds })
