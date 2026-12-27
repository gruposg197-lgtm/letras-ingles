import { describe, expect, it, vi } from 'vitest'
import { activeLine, findLyrics, guessSong, parseLrc } from './lyrics.js'

const replies = (...bodies) => {
  const f = vi.fn()
  bodies.forEach((b) => f.mockResolvedValueOnce(new Response(JSON.stringify(b))))
  return f
}
const song = (o) => ({ artistName: 'A', trackName: 'Song', duration: 200, plainLyrics: 'x', syncedLyrics: null, ...o })

describe('guessSong', () => {
  it.each([
    ['Queen – Bohemian Rhapsody (Official Video Remastered)', 'Queen Official', 'Queen', 'Bohemian Rhapsody'],
    ['Adele - Hello [Official Audio]', 'AdeleVEVO', 'Adele', 'Hello'],
    ['Yellow', 'Coldplay - Topic', 'Coldplay', 'Yellow'],
    ['Bohemian Rhapsody - Remastered 2011', 'Queen - Topic', 'Queen', 'Bohemian Rhapsody'],
    ['Song - Live at Wembley', 'X - Topic', 'X', 'Song'],
    ['Oasis - Live Forever', 'OasisVEVO', 'Oasis', 'Live Forever'],
    ['Oasis - Live Forever - Remastered', 'Oasis', 'Oasis', 'Live Forever'],
    ['Adele - Hello | Official Video', 'Adele', 'Adele', 'Hello'],
    ['Song (Birthday Mix)', 'X - Topic', 'X', 'Song (Birthday Mix)'],
    ['Say It (feat. Someone)', 'X - Topic', 'X', 'Say It (feat. Someone)'],
  ])('%s', (t, c, artist, title) => expect(guessSong(t, c)).toEqual({ artist, title }))
})

describe('parseLrc', () => {
  it('ordena, repite marcas y conserva pausas', () => {
    expect(parseLrc('[ar:X]\n[00:10.50][01:00.00]again\n[00:05.00]first\n[00:12.00]')).toEqual([
      { time: 5, text: 'first' }, { time: 10.5, text: 'again' }, { time: 12, text: '' }, { time: 60, text: 'again' },
    ])
  })
  it('aplica offset', () => expect(parseLrc('[offset:+500]\n[00:05.00]a')[0].time).toBe(4.5))
})

it('línea activa', () => {
  const l = [{ time: 5 }, { time: 10 }]
  expect([0, 5, 9.9, 99].map((t) => activeLine(l, t))).toEqual([-1, 0, 0, 1])
})

describe('findLyrics', () => {
  it('elige la sincronizada con duración más parecida', async () => {
    const f = replies([song({ syncedLyrics: '[00:01.00]mal', duration: 300 }), song({ syncedLyrics: '[00:01.00]bien', duration: 201 })])
    const r = await findLyrics({ artist: 'A & B', title: 'Song', duration: 200 }, f)
    expect(r).toMatchObject({ status: 'synced', farApart: false, lines: [{ time: 1, text: 'bien' }] })
    expect(f.mock.calls[0][0]).toContain('artist_name=A+%26+B')
  })
  it('marca cuando la versión es otra', async () => {
    const r = await findLyrics({ artist: 'A', title: 'S', duration: 200 }, replies([song({ syncedLyrics: '[00:01.00]a', duration: 260 })]))
    expect(r.farApart).toBe(true)
  })
  it('usa letra fija', async () => {
    const r = await findLyrics({ artist: 'A', title: 'S' }, replies([song({ plainLyrics: 'a\nb' })]))
    expect(r).toMatchObject({ status: 'plain', lines: [{ time: null, text: 'a' }, { time: null, text: 'b' }] })
  })
  it('reintenta con búsqueda libre; sin resultados no es error', async () => {
    const f = replies([], [song({ plainLyrics: null })])
    expect((await findLyrics({ artist: 'A', title: 'S' }, f)).status).toBe('none')
    expect(f).toHaveBeenCalledTimes(2)
  })
  it('avisa si el servicio falla', async () => {
    await expect(findLyrics({ artist: 'A', title: 'S' }, async () => new Response('', { status: 500 }))).rejects.toThrow(/500/)
  })
})
