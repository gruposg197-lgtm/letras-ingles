import { useEffect, useRef } from 'react'

let apiPromise
function loadApi() {
  apiPromise ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      apiPromise = undefined
      script.remove()
      reject(new Error('No se pudo conectar con YouTube. Revisa tu internet.'))
    }
    document.head.append(script)
  })
  return apiPromise
}

// onStatus recibe { playing: true } | { errorCode } | { message }
export default function Player({ videoId, onStatus }) {
  const box = useRef(null)

  useEffect(() => {
    let player
    let cancelled = false
    const target = document.createElement('div')
    box.current.replaceChildren(target)
    loadApi().then((YT) => {
      if (cancelled) return
      player = new YT.Player(target, {
        width: '100%',
        height: '100%',
        videoId,
        playerVars: { playsinline: 1, origin: window.location.origin },
        events: {
          onStateChange: (e) => e.data === YT.PlayerState.PLAYING && onStatus({ playing: true }),
          onError: (e) => onStatus({ errorCode: e.data }),
        },
      })
    }).catch((e) => !cancelled && onStatus({ message: e.message }))
    return () => {
      cancelled = true
      player?.destroy()
    }
  }, [videoId, onStatus])

  return <div className="player" ref={box} />
}
