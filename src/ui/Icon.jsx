const PATHS = {
  canciones: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  clips: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  libros: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2Zm0 0v14',
  lecciones: 'M12 4 2 9l10 5 10-5-10-5ZM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  palabras: 'M8 3h11a2 2 0 0 1 2 2v11M3 8h13v13H3z',
  ajustes: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  voz: 'M4 9v6h4l5 4V5L8 9H4ZM17 9a4 4 0 0 1 0 6',
  borrar: 'M6 6l12 12M18 6 6 18',
}
export default function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
}
