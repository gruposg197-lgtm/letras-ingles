import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { explain, explainKey } from './lib/claude.js'
import { signIn as googleSignIn } from './lib/googleAuth.js'
import { addWord, currentStreak, learningTexts, markKnown, review, touchStreak } from './lib/srs.js'
import { cleanList, cleanSettings, load, save } from './lib/storage.js'
import { learningIndex } from './lib/text.js'
import { createYouTube } from './lib/youtube.js'

const Store = createContext(null)
export const useStore = () => useContext(Store)

const DEFAULTS = { claudeKey: '', model: 'claude-opus-5-6', youtubeKey: '', level: 'A2', google: false }
const MAX_EXPLANATIONS = 500

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(() => cleanSettings(load('ajustes', {}), DEFAULTS))
  const [words, setWords] = useState(() => cleanList(load('palabras', []), ['key', 'text', 'meaning', 'line']))
  const [streak, setStreak] = useState(() => load('racha', null))
  const [recent, setRecent] = useState(() => cleanList(load('recientes', []), ['id', 'title']))
  const [lessons, setLessons] = useState(() => cleanList(load('lecciones', []), ['id', 'title']))
  const [item, setItem] = useState(null)
  const [notice, setNotice] = useState('')
  const token = useRef(null)
  const signingIn = useRef(null)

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

  // Varias peticiones a la vez comparten un solo inicio de sesión.
  const signIn = useCallback(() => {
    signingIn.current ??= googleSignIn().then((t) => {
      token.current = t
      setSettings((s) => ({ ...s, google: true }))
      return t
    }).finally(() => { signingIn.current = null })
    return signingIn.current
  }, [])
  const signOut = useCallback(async () => {
    // Retirar el permiso deja elegir otra cuenta la próxima vez.
    try {
      const current = token.current ?? await signIn()
      const res = await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', body: new URLSearchParams({ token: current }) })
      if (!res.ok) throw new Error()
    } catch {
      setNotice('Cerré la sesión aquí, pero no pude avisar a Google. Puedes quitar el permiso en tu cuenta de Google.')
    }
    token.current = null
    setSettings((s) => ({ ...s, google: false }))
  }, [signIn])

  const youtube = useMemo(() => createYouTube({
    apiKey: settings.youtubeKey.trim(),
    async getToken(renew) {
      if (!settings.google) return null
      if (token.current && !renew) return token.current
      token.current = null
      return signIn()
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

  const learning = useMemo(() => learningIndex(learningTexts(words)), [words])

  const value = {
    learning,
    settings, setSettings, words, recent, lessons, setLessons, item, setItem, notice, setNotice,
    youtube, signIn, signOut, touch, explainItem,
    streak: currentStreak(streak),
    addRecent: useCallback((video) => setRecent((r) => [video, ...r.filter((v) => v.id !== video.id)].slice(0, 30)), []),
    saveWord: (entry) => { setWords((w) => addWord(w, entry)); touch() },
    knowWord: (text) => setWords((w) => markKnown(w, text)),
    reviewWord: (key, knew) => { setWords((w) => review(w, key, knew)); touch() },
    removeWord: (key) => setWords((w) => w.filter((x) => x.key !== key)),
  }
  return <Store.Provider value={value}>{children}</Store.Provider>
}
