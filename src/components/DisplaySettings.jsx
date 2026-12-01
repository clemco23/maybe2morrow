import { useEffect, useState } from 'react'
import styles from './AudioSettings.module.css'

// The game opened from the home screen already fills the whole screen.
function isInstalled() {
  return (
    window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)')
      .matches || window.navigator.standalone === true
  )
}

async function setFullscreen(enabled) {
  try {
    if (!enabled) {
      await document.exitFullscreen()
      return
    }
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    // Android keeps the game in landscape while it is fullscreen.
    await window.screen.orientation?.lock?.('landscape')
  } catch {
    // The browser refused, the game simply stays in its window.
  }
}

export default function DisplaySettings() {
  const [fullscreen, setFullscreenState] = useState(() =>
    Boolean(document.fullscreenElement),
  )

  useEffect(() => {
    const onChange = () =>
      setFullscreenState(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  if (isInstalled()) return null

  return (
    <fieldset className={styles.group}>
      <legend>Affichage</legend>
      {document.fullscreenEnabled ? (
        <label className={styles.mute}>
          Plein écran
          <input
            type="checkbox"
            checked={fullscreen}
            onChange={(event) => setFullscreen(event.target.checked)}
          />
        </label>
      ) : (
        <p className={styles.tip}>
          Pour jouer en plein écran, ajoute le jeu à l’écran d’accueil : bouton
          Partager, puis « Sur l’écran d’accueil ».
        </p>
      )}
    </fieldset>
  )
}
