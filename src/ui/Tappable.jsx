import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import { excerpt, rangeText, tokenize } from '../lib/text.js'
import { useStore } from '../store.jsx'

const Words = memo(function Words({ tokens, from, to }) {
  return tokens.map((t, i) => (t.word
    ? <span key={i} data-i={i} className={i >= from && i <= to ? 'w on' : 'w'}>{t.value}</span>
    : <span key={i} className={i > from && i < to ? 'on' : undefined}>{t.value}</span>))
})

// Tocar una palabra o arrastrar sobre varias abre su significado.
export default function Tappable({ text, source, context, as: Tag = 'p', className = '', onSelect }) {
  const owner = useId()
  const { item, setItem } = useStore()
  const tokens = useMemo(() => tokenize(text), [text])
  const [range, setRange] = useState(null)
  const start = useRef(null)
  const end = useRef(null)
  const box = useRef(null)

  const indexAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-i]')
    return el && box.current.contains(el) ? Number(el.dataset.i) : null
  }
  const down = (e) => {
    const i = indexAt(e.clientX, e.clientY)
    if (i === null) return
    start.current = end.current = i
    setRange([i, i])
    box.current.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (start.current === null) return
    const i = indexAt(e.clientX, e.clientY)
    if (i === null) return
    end.current = i
    setRange([start.current, i])
  }
  const up = (e) => {
    if (start.current === null) return
    // Se lee de las referencias: el último movimiento puede no haberse dibujado todavía.
    move(e)
    const [from, to] = [start.current, end.current].sort((a, b) => a - b)
    start.current = null
    onSelect?.()
    setItem({ owner, source, context, line: text, excerpt: excerpt(tokens, from, to), selection: rangeText(tokens, from, to) })
  }
  // El navegador cancela el toque cuando la persona se desplaza por la página.
  const cancel = () => { start.current = null; setRange(null) }

  // Que la hoja de significado no tape lo que se tocó.
  const mine = item?.owner === owner
  useEffect(() => {
    if (!mine) return
    const { bottom } = box.current.getBoundingClientRect()
    const limit = innerHeight * 0.5
    if (bottom > limit) scrollBy({ top: bottom - limit, behavior: 'smooth' })
  }, [mine])

  const visible = range && (start.current !== null || mine)
  const [from, to] = visible ? [Math.min(...range), Math.max(...range)] : [-1, -1]
  return (
    <Tag ref={box} lang="en" className={`tappable ${className}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
      <Words tokens={tokens} from={from} to={to} />
    </Tag>
  )
}
