import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { explain, explainKey } from './lib/claude.js'
import { signIn as googleSignIn } from './lib/googleAuth.js'
import { addWord, currentStreak, review, touchStreak } from './lib/srs.js'
import { load, save } from './lib/storage.js'
import { createYouTube } from './lib/youtube.js'

const Store = createContext(null)
export const useStore = () => useContext(Store)

const DEFAULTS = { claudeKey: '', model: 'claude-opus-5-6', youtubeKey: '', google: false }
const MAX_EXPLANATIONS = 500
const list = (key) => { const v = load(key, []); return Array.isArray(v) ? v : [] }

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...load('ajustes', {}) }))
  const [words, setWords] = useState(() => list('palabras'))
  const [streak, setStreak] = useState(() => load('racha', null))
  const [recent, setRecent] = useState(() => list('recientes'))
  const [lessons, setLessons] = useState(() => list('lecciones'))
  const [item, setItem] = useState(null)
  const [notice, setNotice] = useState('')
  const token = useRef(null)

  const persist = useCallback((key, value) => {
    if (!save(key, value)) setNotice('La memoria de la app está llena. Borra algunas palabras o lecciones.')
  }, [])
  useEffect(() => persist('ajustes', settings), [settings, persist])
  useEffect(() => persist('palabras', words), [words, persist])
  useEffect(() => persist('racha', streak), [streak, persist])
  useEffect(() => persist('recientes', recent), [recent, persist])
  useEffect(() => persist('lecciones', lessons), [lessons, persist])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(t)
  }, [notice])

  const signIn = useCallback(async () => {
    token.current = await googleSignIn()
    setSettings((s) => ({ ...s, google: true }))
    return token.current
  }, [])
  const signOut = useCallback(() => {
    token.current = null
    setSettings((s) => ({ ...s, google: false }))
  }, [])

  const youtube = useMemo(() => createYouTube({
    apiKey: settings.youtubeKey.trim(),
    async getToken(renew) {
      if (!settings.google) return null
      if (token.current && !renew) return token.current
      try { return await signIn() } catch { token.current = null; return null }
    },
  }), [settings.google, settings.youtubeKey, signIn])

  const touch = useCallback(() => setStreak((s) => touchStreak(s)), [])

  const explainItem = useCallback(async (target) => {
    const key = explainKey(target)
    const cache = load('explicaciones', {})
    if (cache[key]) return cache[key]
    const answer = await explain({ apiKey: settings.claudeKey.trim(), model: settings.model }, target)
    // Se vuelve a leer: otra consulta pudo guardar mientras esta esperaba.
    const entries = Object.entries({ ...load('explicaciones', {}), [key]: answer })
    save('explicaciones', Object.fromEntries(entries.slice(-MAX_EXPLANATIONS)))
    return answer
  }, [settings.claudeKey, settings.model])

  const value = {
    settings, setSettings, words, recent, lessons, setLessons, item, setItem, notice, setNotice,
    youtube, signIn, signOut, touch, explainItem,
    streak: currentStreak(streak),
    addRecent: useCallback((video) => setRecent((r) => [video, ...r.filter((v) => v.id !== video.id)].slice(0, 30)), []),
    saveWord: (entry) => { setWords((w) => addWord(w, entry)); touch() },
    reviewWord: (key, knew) => { setWords((w) => review(w, key, knew)); touch() },
    removeWord: (key) => setWords((w) => w.filter((x) => x.key !== key)),
  }
  return <Store.Provider value={value}>{children}</Store.Provider>
}
