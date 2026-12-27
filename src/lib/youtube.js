const ID = /^[\w-]{11}$/

export function parseVideoId(text) {
  const t = text.trim()
  if (ID.test(t)) return t
  let url
  try { url = new URL(t) } catch { return null }
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  let id = null
  if (host === 'youtu.be') id = url.pathname.slice(1)
  else if (host === 'youtube.com') {
    id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]
  }
  return id && ID.test(id) ? id : null
}

export function playerErrorText(code) {
  if (code === 101 || code === 150) return `El dueño no permite usar este video en otras apps (código ${code}).`
  if (code === 100) return `El video no existe o es privado (código ${code}).`
  if (code === 153) return `YouTube no reconoce la app (código ${code}).`
  return `YouTube no pudo reproducir el video (código ${code}).`
}

// Categoría 10 = Música. Solo mira los 50 "Me gusta" más recientes.
export async function fetchLikedMusic(token, fetchFn = fetch) {
  const res = await fetchFn(
    'https://www.googleapis.com/youtube/v3/videos?part=snippet&myRating=like&maxResults=50',
    { headers: { Authorization: `Bearer ${token}` } },
  )
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Google respondió ${res.status}: ${data.error?.message ?? 'sin detalle'}`)
  const items = data.items ?? []
  return {
    total: items.length,
    music: items.filter((v) => v.snippet.categoryId === '10').map((v) => ({
      id: v.id,
      title: v.snippet.title,
      channel: v.snippet.channelTitle.replace(/ - Topic$/, ''),
    })),
  }
}
