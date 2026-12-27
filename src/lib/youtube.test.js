import { describe, expect, it, vi } from 'vitest'
import { AuthNeeded, createYouTube, parseVideoId, playerErrorText } from './youtube.js'

const ID = 'dQw4w9WgXcQ'

describe('parseVideoId', () => {
  it.each([
    `https://music.youtube.com/watch?v=${ID}&list=RDAMVM&si=abc`,
    `https://www.youtube.com/watch?list=PL1&v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `  ${ID} `,
  ])('obtiene el id de %s', (t) => expect(parseVideoId(t)).toBe(ID))
  // "wonderwalls" tiene 11 letras: es una búsqueda, no un id.
  it.each(['', 'hola mundo', 'wonderwalls', 'https://example.com/watch?v=' + ID, 'https://youtu.be/'])(
    'rechaza "%s"', (t) => expect(parseVideoId(t)).toBeNull())
})

it('explica los bloqueos con su código', () => {
  expect(playerErrorText(150)).toMatch(/dueño.*150/)
  expect(playerErrorText(153)).toMatch(/153/)
  expect(playerErrorText(999)).toMatch(/999/)
})

const res = (body, status = 200) => new Response(JSON.stringify(body), { status })
const vid = (id, title, channelTitle) => ({ id: { videoId: id }, snippet: { title, channelTitle } })

describe('createYouTube', () => {
  it('busca solo música, con clave, y pone primero lo oficial', async () => {
    const f = vi.fn(async () => res({ items: [vid('a', 'Cover &amp; more', 'X'), vid('b', 'Song', 'Band - Topic')] }))
    const yt = createYouTube({ getToken: async () => null, apiKey: 'K' }, f)
    expect((await yt.searchSongs('q')).map((v) => [v.id, v.title])).toEqual([['b', 'Song'], ['a', 'Cover & more']])
    expect(f.mock.calls[0][0]).toMatch(/videoCategoryId=10/)
    expect(f.mock.calls[0][0]).toMatch(/key=K/)
  })
  it('renueva el token vencido una vez', async () => {
    const f = vi.fn().mockResolvedValueOnce(res({}, 401)).mockResolvedValueOnce(res({ items: [] }))
    const getToken = vi.fn(async (renew) => (renew ? 'nuevo' : 'viejo'))
    await createYouTube({ getToken }, f).likedSongs()
    expect(f.mock.calls[1][1].headers.Authorization).toBe('Bearer nuevo')
  })
  it('pide acceso si no hay sesión ni clave', async () => {
    const yt = createYouTube({ getToken: async () => null, apiKey: '' }, vi.fn())
    await expect(yt.searchSongs('q')).rejects.toBeInstanceOf(AuthNeeded)
    await expect(createYouTube({ getToken: async () => null, apiKey: 'K' }, vi.fn()).playlists()).rejects.toBeInstanceOf(AuthNeeded)
  })
  it('explica cuota agotada y API apagada', async () => {
    const yt = (reason) => createYouTube({ getToken: async () => 't' }, async () => res({ error: { errors: [{ reason }] } }, 403))
    await expect(yt('quotaExceeded').searchSongs('q')).rejects.toThrow(/Mañana/)
    await expect(yt('accessNotConfigured').searchSongs('q')).rejects.toThrow(/YouTube Data API/)
  })
  it('sin internet y clave inválida se explican', async () => {
    const yt = (f) => createYouTube({ getToken: async () => null, apiKey: 'K' }, f)
    await expect(yt(async () => { throw new TypeError('Failed to fetch') }).searchSongs('q')).rejects.toThrow(/internet/)
    await expect(yt(async () => res({ error: { message: 'API key not valid. Please pass a valid API key.' } }, 400)).searchSongs('q')).rejects.toBeInstanceOf(AuthNeeded)
  })
  it('muestra el motivo real si Google falla, y usa la clave si hay', async () => {
    const getToken = async () => { throw new Error('motivo real') }
    const f = async () => res({ items: [] })
    await expect(createYouTube({ getToken, apiKey: '' }, f).searchSongs('q')).rejects.toThrow('motivo real')
    await expect(createYouTube({ getToken, apiKey: 'K' }, f).playlists()).rejects.toThrow('motivo real')
    expect(await createYouTube({ getToken, apiKey: 'K' }, f).searchSongs('q')).toEqual([])
  })
  it('filtra Me gusta por música y recorre páginas', async () => {
    const like = (id, categoryId) => ({ id, snippet: { title: id, channelTitle: 'c', categoryId } })
    const f = vi.fn().mockResolvedValueOnce(res({ items: [like('a', '10'), like('b', '22')], nextPageToken: 'P' })).mockResolvedValueOnce(res({ items: [like('c', '10')] }))
    expect((await createYouTube({ getToken: async () => 't' }, f).likedSongs()).map((v) => v.id)).toEqual(['a', 'c'])
    expect(f.mock.calls[1][0]).toMatch(/pageToken=P/)
  })
  it('omite videos borrados de una lista', async () => {
    const f = async () => res({ items: [{ snippet: { title: 'Deleted video', resourceId: { videoId: 'x' } } }, { snippet: { title: 'S', videoOwnerChannelTitle: 'B - Topic', resourceId: { videoId: 'y' } } }] })
    expect((await createYouTube({ getToken: async () => 't' }, f).playlist('p')).map((v) => v.id)).toEqual(['y'])
  })
})
