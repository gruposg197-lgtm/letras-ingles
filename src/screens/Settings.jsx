import { useState } from 'react'
import { MODELS } from '../lib/claude.js'
import { useStore } from '../store.jsx'

export default function Settings() {
  const { settings, setSettings, signIn, signOut } = useStore()
  const [error, setError] = useState('')
  const set = (key) => (e) => setSettings((s) => ({ ...s, [key]: e.target.value }))
  const login = async () => {
    setError('')
    try { await signIn() } catch (e) { setError(e.message) }
  }
  return (
    <>
      <h1>Ajustes</h1>
      <p className="muted">Todo se guarda solo en este teléfono.</p>
      <section className="stack">
        <h2>Claude</h2>
        <label className="stack">Clave de Claude
          <input type="password" autoComplete="off" placeholder="sk-ant-…" value={settings.claudeKey} onChange={set('claudeKey')} />
        </label>
        <p className="muted small">Se usa para explicar palabras y crear lecciones. Se paga por uso en tu cuenta de Claude. La consigues en platform.claude.com.</p>
        <label className="stack">Modelo
          <select value={settings.model} onChange={set('model')}>{MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
        </label>
      </section>
      <section className="stack">
        <h2>YouTube</h2>
        {settings.google
          ? <><p>Sesión de Google iniciada.</p><button className="quiet" onClick={signOut}>Cerrar sesión</button></>
          : <button onClick={login}>Iniciar sesión con Google</button>}
        {error && <p role="alert">{error}</p>}
        <label className="stack">Clave de YouTube (opcional)
          <input type="password" autoComplete="off" value={settings.youtubeKey} onChange={set('youtubeKey')} />
        </label>
        <p className="muted small">Solo hace falta si quieres buscar sin iniciar sesión. Pegar enlaces funciona siempre.</p>
      </section>
    </>
  )
}
