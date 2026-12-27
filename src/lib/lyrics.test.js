import { expect, it, vi } from 'vitest'
import { findLyrics } from './lyrics.js'

const reply = (body, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }))
const q = { artist: 'A & B', title: 'Song' }

it('prefiere la letra sincronizada', async () => {
  const f = reply([
    { artistName: 'A', trackName: 'Song', plainLyrics: 'x', syncedLyrics: null },
    { artistName: 'A', trackName: 'Song', plainLyrics: 'x', syncedLyrics: '[00:01.00] x' },
  ])
  expect(await findLyrics(q, f)).toEqual({ status: 'synced', artist: 'A', title: 'Song', text: '[00:01.00] x' })
  expect(f.mock.calls[0][0]).toContain('artist_name=A+%26+B')
})

it('usa la letra fija si no hay sincronizada', async () => {
  const f = reply([{ artistName: 'A', trackName: 'Song', plainLyrics: 'x', syncedLyrics: null }])
  expect((await findLyrics(q, f)).status).toBe('plain')
})

it('sin resultados no es un error', async () => {
  expect((await findLyrics(q, reply([]))).status).toBe('none')
  const instrumental = [{ artistName: 'A', trackName: 'Song', plainLyrics: null, syncedLyrics: null }]
  expect((await findLyrics(q, reply(instrumental))).status).toBe('none')
})

it('avisa si el servicio falla', async () => {
  await expect(findLyrics(q, reply({}, 500))).rejects.toThrow(/500/)
})
