export async function findLyrics({ artist, title }, fetchFn = fetch) {
  const query = new URLSearchParams({ artist_name: artist, track_name: title })
  const res = await fetchFn(`https://lrclib.net/api/search?${query}`)
  if (!res.ok) throw new Error(`El servicio de letras respondió ${res.status}`)
  const songs = await res.json()
  const synced = songs.find((s) => s.syncedLyrics)
  const best = synced ?? songs.find((s) => s.plainLyrics)
  if (!best) return { status: 'none', artist, title, text: '' }
  return {
    status: synced ? 'synced' : 'plain',
    artist: best.artistName,
    title: best.trackName,
    text: best.syncedLyrics ?? best.plainLyrics,
  }
}
