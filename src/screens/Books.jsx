import { BOOKS, LEVELS } from '../lib/books.js'
import { readToday } from '../lib/reading.js'
import { load } from '../lib/storage.js'
import Goal from '../ui/Goal.jsx'

export default function Books() {
  const progress = load('lectura', {})
  return (
    <>
      <h1>Libros</h1>
      <p className="muted">Textos en inglés original. Se descargan una vez y luego se leen sin internet.</p>
      <Goal seconds={readToday(load('meta-lectura', null))} />
      {LEVELS.map(([level, about]) => (
        <section key={level}>
          <h2>{level}</h2>
          {about && <p className="muted">{about}</p>}
          <ul className="list">
            {BOOKS.filter((b) => b.level === level).map((b) => (
              <li key={b.id}><a className="entry" href={`#/libros/${b.id}`}><strong lang="en">{b.title}</strong><small>{b.about ?? b.author}{progress[b.id] > 0 && `, vas en la página ${progress[b.id] + 1}`}</small></a></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="muted small">Textos del Proyecto Gutenberg.</p>
    </>
  )
}
