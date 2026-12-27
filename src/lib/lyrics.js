const NOISE = /\s*[([][^)\]]*\b(?:official|oficial|video\w*|audio|lyrics?|letra|visuali[sz]er|remaster\w*|hd|4k|mv)\b[^)\]]*[)\]]/gi

const AFTER_BAR = /\s*[|｜][^|｜]*\b(?:official|oficial|video\w*|audio|lyrics?|letra)\b.*$/i
const VERSION = /\s+[-–—]\s+[^-–—]*\b(?:remaster\w*|live|en vivo|radio edit|acoustic|mono|stereo|(?:single|album) version|bonus track)\b[^-–—]*$/i

// Deduce artista y canción a partir del título y el canal de YouTube.
export function guessSong(title, channel = '') {
  const clean = title.replace(NOISE, '').replace(AFTER_BAR, '').trim()
  const base = clean.replace(VERSION, '').trim()
  // En los canales "Topic" de YouTube Music el título es solo la canción.
  if (/ - Topic$/.test(channel)) return { artist: channel.replace(/ - Topic$/, ''), title: base }
  const parts = (text) => text.match(/^(.+?)\s+[-–—]\s+(.+)$/)
  // "Oasis - Live Forever" no lleva versión: solo se quita si aún queda "artista - canción".
  const split = parts(base) ?? parts(clean)
  if (split) return { artist: split[1].trim(), title: split[2].trim() }
  return { artist: channel.replace(/VEVO$/, '').trim(), title: clean }
}

// Devuelve [{ time, text }] ordenado. Acepta varias marcas de tiempo por línea.
export function parseLrc(lrc) {
  const offset = Number(lrc.match(/^\[offset:\s*([+-]?\d+)\]/im)?.[1] ?? 0) / 1000
  const lines = []
  for (const raw of lrc.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)]
    if (!stamps.length) continue
    const text = raw.replace(/\[[^\]]*\]|<\d+:\d+(?:\.\d+)?>/g, '').trim()
    for (const [, min, sec] of stamps) {
      lines.push({ time: Math.max(0, Number(min) * 60 + Number(sec.replace(':', '.')) - offset), text })
    }
  }
  return lines.sort((a, b) => a.time - b.time)
}

export function activeLine(lines, time) {
  let active = -1
  for (let i = 0; i < lines.length && lines[i].time <= time; i++) active = i
  return active
}

function pick(songs, duration) {
  const usable = songs.filter((s) => s.syncedLyrics || s.plainLyrics)
  const gap = (s) => (duration && s.duration ? Math.abs(s.duration - duration) : 0)
  // Una letra sincronizada de otra versión (más de 15 s de diferencia) vale menos que una cercana.
  const score = (s) => (s.syncedLyrics ? 0 : 1000) + gap(s)
  return usable.sort((a, b) => score(a) - score(b))[0]
}

export async function findLyrics({ artist, title, duration }, fetchFn = fetch) {
  const search = async (params) => {
    const res = await fetchFn(`https://lrclib.net/api/search?${new URLSearchParams(params)}`)
    if (!res.ok) throw new Error(`El servicio de letras respondió ${res.status}.`)
    return res.json()
  }
  let best = pick(await search({ track_name: title, artist_name: artist }), duration)
  if (!best) best = pick(await search({ q: `${artist} ${title}`.trim() }), duration)
  if (!best) return { status: 'none', lines: [] }
  const info = { artist: best.artistName, title: best.trackName }
  if (best.syncedLyrics) {
    const lines = parseLrc(best.syncedLyrics)
    const farApart = Boolean(duration && best.duration && Math.abs(best.duration - duration) > 15)
    if (lines.length) return { status: 'synced', ...info, lines, farApart }
  }
  const plain = best.plainLyrics ?? ''
  return { status: 'plain', ...info, lines: plain.split(/\r?\n/).map((text) => ({ time: null, text: text.trim() })) }
}
