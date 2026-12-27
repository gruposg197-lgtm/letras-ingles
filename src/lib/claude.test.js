import Anthropic from '@anthropic-ai/sdk'
import { expect, it, vi } from 'vitest'
import { explain, explainKey, makeLesson } from './claude.js'

const item = { selection: 'gave up', line: 'I gave up on you', source: 'Song · A', context: 'all lyrics' }
const cfg = { apiKey: 'k', model: 'claude-opus-5-6' }
const ok = { say: 'guéiv ap', ipa: '/ɡeɪv ʌp/', meaning: 'me rendí', why: 'phrasal verb', example: 'I gave up coffee.' }
const client = (impl) => { const create = vi.fn(impl); return [create, () => ({ beta: { messages: { create } } })] }
const reply = (body, stop_reason = 'end_turn') => async () => ({ stop_reason, content: [{ type: 'text', text: JSON.stringify(body) }] })

it('envía contexto y selección, y devuelve el significado', async () => {
  const [create, make] = client(reply(ok))
  expect(await explain(cfg, item, make)).toEqual(ok)
  const req = create.mock.calls[0][0]
  expect(req.system[1].text).toContain('all lyrics')
  expect(req.messages[0].content).toContain('gave up')
  expect(req.output_config.format.schema.required).toEqual(expect.arrayContaining(['ipa', 'say']))
  expect(req.fallbacks).toBe('default')
})
it('Haiku va sin fallbacks', async () => {
  const [create, make] = client(reply(ok))
  await explain({ ...cfg, model: 'claude-haiku-5-5' }, item, make)
  expect(create.mock.calls[0][0]).not.toHaveProperty('fallbacks')
})
it('sin clave avisa sin llamar', async () => {
  const [create, make] = client(reply(ok))
  await expect(explain({ ...cfg, apiKey: '' }, item, make)).rejects.toThrow(/Ajustes/)
  expect(create).not.toHaveBeenCalled()
})
it('traduce los errores', async () => {
  const fail = (status, message) => client(async () => { throw Anthropic.APIError.generate(status, { error: { message } }, message, new Headers()) })[1]
  await expect(explain(cfg, item, fail(401, 'x'))).rejects.toThrow(/no es válida/)
  await expect(explain(cfg, item, fail(400, 'Your credit balance is too low'))).rejects.toThrow(/saldo/)
  await expect(explain(cfg, item, client(async () => { throw new Anthropic.APIConnectionError({}) })[1])).rejects.toThrow(/internet/)
  await expect(explain(cfg, item, client(reply({}, 'refusal'))[1])).rejects.toThrow(/no pudo/)
  await expect(explain(cfg, item, client(reply({}, 'schema_enforcement_failed'))[1])).rejects.toThrow(/incompleta/)
})
it('la clave de caché distingue la línea', () => {
  expect(explainKey(item)).not.toBe(explainKey({ ...item, line: 'other' }))
})
it('prepara la lección', async () => {
  const lesson = { title: 't', intro: 'i', dialogue: [], exercises: [{ type: 'choice', prompt: 'p', options: ['a', 'b'], answer: 'a' }] }
  expect(await makeLesson(cfg, { level: 'A1', topic: 'X' }, client(reply(lesson))[1])).toMatchObject({ level: 'A1', topic: 'X', title: 't' })
})
