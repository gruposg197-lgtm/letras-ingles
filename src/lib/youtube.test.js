import { describe, expect, it, vi } from 'vitest'
import { fetchLikedMusic, parseVideoId, playerErrorText } from './youtube.js'

const ID = 'dQw4w9WgXcQ'

describe('parseVideoId', () => {
  it.each([
    `https://music.youtube.com/watch?v=${ID}&list=RDAMVM&si=abc`,
    `https://www.youtube.com/watch?list=PL1&v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `  ${ID} `,
  ])('obtiene el id de %s', (t) => expect(parseVideoId(t)).toBe(ID))

  it.each(['', 'hola mundo', 'https://example.com/watch?v=' + ID, 'https://youtu.be/'])(
    'rechaza "%s"', (t) => expect(parseVideoId(t)).toBeNull())
})

describe('playerErrorText', () => {
  it('explica los bloqueos e incluye el código', () => {
    expect(playerErrorText(150)).toMatch(/dueño.*150/)
    expect(playerErrorText(101)).toMatch(/dueño.*101/)
    expect(playerErrorText(153)).toMatch(/153/)
    expect(playerErrorText(999)).toMatch(/999/)
  })
})

const json = (body, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }))

describe('fetchLikedMusic', () => {
  it('separa la música del resto y envía el token', async () => {
    const f = json({ items: [
      { id: 'a', snippet: { title: 'Song', channelTitle: 'Artist - Topic', categoryId: '10' } },
      { id: 'b', snippet: { title: 'Vlog', channelTitle: 'X', categoryId: '22' } },
    ] })
    expect(await fetchLikedMusic('tok', f)).toEqual({
      total: 2, music: [{ id: 'a', title: 'Song', channel: 'Artist' }],
    })
    const [url, opts] = f.mock.calls[0]
    expect(url).toContain('myRating=like')
    expect(opts.headers.Authorization).toBe('Bearer tok')
  })

  it('muestra el motivo que da Google', async () => {
    const f = json({ error: { message: 'API not enabled' } }, 403)
    await expect(fetchLikedMusic('tok', f)).rejects.toThrow(/403.*API not enabled/)
  })
})
