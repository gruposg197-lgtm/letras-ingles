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

// control.current recibe { time, playing, play, pause, seek }.
// onInfo({ title, channel, duration }) y onError({ code } | { message } | null) deben ser estables.
export default function Player({ videoId, captions = false, control, onInfo, onError }) {
  const box = useRef(null)

  useEffect(() => {
    let player
    let cancelled = false
    const target = document.createElement('div')
    box.current.replaceChildren(target)
    loadApi().then((YT) => {
      if (cancelled) return
      const report = () => {
        const { title, author } = player.getVideoData?.() ?? {}
        if (title) onInfo({ title, channel: author ?? '', duration: Math.round(player.getDuration() || 0) })
      }
      player = new YT.Player(target, {
        width: '100%',
        height: '100%',
        videoId,
        playerVars: { playsinline: 1, rel: 0, origin: location.origin, ...(captions && { cc_load_policy: 1, cc_lang_pref: 'en', hl: 'en' }) },
        events: {
          onReady: () => {
            control.current = {
              time: () => player.getCurrentTime(),
              playing: () => [YT.PlayerState.PLAYING, YT.PlayerState.BUFFERING].includes(player.getPlayerState()),
              play: () => player.playVideo(),
              pause: () => player.pauseVideo(),
              seek: (s) => player.seekTo(Math.max(0, s), true),
            }
            report()
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) onError(null)
            report()
          },
          onError: (e) => onError({ code: e.data }),
        },
      })
    }).catch((e) => !cancelled && onError({ message: e.message }))
    return () => {
      cancelled = true
      control.current = null
      player?.destroy?.()
    }
  }, [videoId, captions, control, onInfo, onError])

  return <div className="player" ref={box} />
}
