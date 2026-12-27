import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import { excerpt, learningMarks, rangeText, tokenize } from '../lib/text.js'
import { useStore } from '../store.jsx'

const Words = memo(function Words({ tokens, from, to, marks }) {
  return tokens.map((t, i) => (t.word
    ? <span key={i} data-i={i} className={`w${i >= from && i <= to ? ' on' : ''}${marks?.has(i) ? ' learning' : ''}`}>{t.value}</span>
    : <span key={i} className={i > from && i < to ? 'on' : undefined}>{t.value}</span>))
})

// Tocar una palabra o arrastrar sobre varias abre su significado.
export default function Tappable({ text, source, context, as: Tag = 'p', className = '', onSelect, markLearning = false, keepAbove = false }) {
  const owner = useId()
  const { item, setItem, learning } = useStore()
  const tokens = useMemo(() => tokenize(text), [text])
  const marks = useMemo(() => (markLearning ? learningMarks(tokens, learning) : null), [markLearning, tokens, learning])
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
    // La tarjeta se coloca junto a lo tocado.
    const rects = [from, to].map((i) => box.current.querySelector(`[data-i="${i}"]`).getBoundingClientRect())
    const anchor = { top: Math.min(...rects.map((b) => b.top)), bottom: Math.max(...rects.map((b) => b.bottom)), x: (rects[0].left + rects[1].right) / 2, keepAbove }
    setItem({ anchor, owner, source, context, line: text, excerpt: excerpt(tokens, from, to), selection: rangeText(tokens, from, to) })
  }
  // El navegador cancela el toque cuando la persona se desplaza por la página.
  const cancel = () => { start.current = null; setRange(null) }

  const mine = item?.owner === owner
  const visible = range && (start.current !== null || mine)
  const [from, to] = visible ? [Math.min(...range), Math.max(...range)] : [-1, -1]
  return (
    <Tag ref={box} lang="en" className={`tappable ${className}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
      <Words tokens={tokens} from={from} to={to} marks={marks} />
    </Tag>
  )
}
