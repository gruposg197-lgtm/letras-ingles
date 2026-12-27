import { Component } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import App from './App.jsx'
import './app.css'

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="screen">
        <h1>Algo falló</h1>
        <p>Tus palabras siguen guardadas.</p>
        <button onClick={() => { location.hash = '#/canciones'; location.reload() }}>Volver a abrir</button>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(<Boundary><App /></Boundary>)
