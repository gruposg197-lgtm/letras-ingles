const ID = /^[\w-]{11}$/
const API = 'https://www.googleapis.com/youtube/v3/'

export function parseVideoId(text) {
  const t = text.trim()
  if (ID.test(t) && /[\d_A-Z-]/.test(t)) return t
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

const ENTITIES = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' }
const decode = (s) => s.replace(/&(amp|quot|#39|lt|gt);/g, (m) => ENTITIES[m])

const toVideo = (id, s) => ({
  id,
  title: decode(s.title),
  channel: decode(s.videoOwnerChannelTitle ?? s.channelTitle ?? ''),
  thumb: s.thumbnails?.medium?.url ?? s.thumbnails?.default?.url ?? null,
})

export class AuthNeeded extends Error {}

// auth: { getToken(renew) -> token | null, apiKey }
export function createYouTube(auth, fetchFn = fetch) {
  async function call(path, params, { needsLogin = false } = {}) {
    let token
    try {
      token = await auth.getToken(false)
    } catch (e) {
      if (needsLogin || !auth.apiKey) throw e
      token = null
    }
    if (needsLogin && !token) throw new AuthNeeded('Inicia sesión con Google para ver tu biblioteca.')
    if (!token && !auth.apiKey) throw new AuthNeeded('Para buscar, inicia sesión con Google o agrega una clave de YouTube en Ajustes.')
    const send = async () => {
      const query = new URLSearchParams(token ? params : { ...params, key: auth.apiKey })
      try {
        return await fetchFn(`${API}${path}?${query}`, token ? { headers: { Authorization: `Bearer ${token}` } } : {})
      } catch {
        throw new Error('No hay conexión con YouTube. Revisa tu internet.')
      }
    }
    let res = await send()
    if (res.status === 401 && token) {
      token = await auth.getToken(true)
      if (!token) throw new AuthNeeded('Tu sesión de Google venció. Inicia sesión otra vez.')
      res = await send()
    }
    const data = await res.json().catch(() => ({}))
    if (res.ok) return data
    const reason = data.error?.errors?.[0]?.reason
    if (reason === 'quotaExceeded') throw new Error('Se acabaron las búsquedas gratuitas de hoy en YouTube. Mañana vuelven. Mientras tanto puedes pegar un enlace.')
    if (reason === 'accessNotConfigured') throw new Error('Falta activar "YouTube Data API v3" en tu proyecto de Google.')
    if (/API key/i.test(data.error?.message ?? '')) throw new AuthNeeded('La clave de YouTube no es válida.')
    throw new Error(`YouTube respondió ${res.status}: ${data.error?.message ?? 'sin detalle'}`)
  }

  async function searchVideos(q, extra) {
    const data = await call('search', { part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: 25, q, ...extra })
    return (data.items ?? []).filter((v) => v.id?.videoId).map((v) => toVideo(v.id.videoId, v.snippet))
  }

  const official = (v) => / - Topic$|VEVO$/.test(v.channel) || /official|oficial/i.test(v.title + v.channel)

  return {
    async searchSongs(q) {
      const found = await searchVideos(q, { videoCategoryId: '10' })
      return [...found.filter(official), ...found.filter((v) => !official(v))]
    },
    searchClips: (q) => searchVideos(`${q} scene clip`, { videoDuration: 'short', relevanceLanguage: 'en', videoCaption: 'closedCaption' }),
    async playlists() {
      const data = await call('playlists', { part: 'snippet,contentDetails', mine: 'true', maxResults: 50 }, { needsLogin: true })
      return (data.items ?? []).map((p) => ({ id: p.id, title: p.snippet.title, count: p.contentDetails?.itemCount ?? 0 }))
    },
    async playlist(id) {
      const songs = []
      let pageToken
      do {
        const data = await call('playlistItems', { part: 'snippet', playlistId: id, maxResults: 50, ...(pageToken && { pageToken }) }, { needsLogin: true })
        for (const item of data.items ?? []) {
          // Los videos privados o borrados no traen canal dueño.
          if (item.snippet.videoOwnerChannelTitle) songs.push(toVideo(item.snippet.resourceId.videoId, item.snippet))
        }
        pageToken = data.nextPageToken
      } while (pageToken && songs.length < 200)
      return songs
    },
    async likedSongs() {
      const songs = []
      let pageToken
      for (let page = 0; page < 4; page++) {
        const data = await call('videos', { part: 'snippet', myRating: 'like', maxResults: 50, ...(pageToken && { pageToken }) }, { needsLogin: true })
        for (const v of data.items ?? []) if (v.snippet.categoryId === '10') songs.push(toVideo(v.id, v.snippet))
        pageToken = data.nextPageToken
        if (!pageToken) break
      }
      return songs
    },
  }
}
