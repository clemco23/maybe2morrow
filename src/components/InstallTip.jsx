import { useState } from 'react'
import { canGoFullscreen, isInstalled } from './displayMode.js'
import styles from './InstallTip.module.css'

const storageKey = 'maybe2morrow:install-tip-dismissed'

function wasDismissed() {
  try {
    return window.localStorage.getItem(storageKey) === 'true'
  } catch {
    return false
  }
}

// On iPhone, only the home screen removes the browser bars. A friend who
// opens a shared link learns it here, once.
export default function InstallTip({ className = '' }) {
  const [visible, setVisible] = useState(
    () => !isInstalled() && !canGoFullscreen() && !wasDismissed(),
  )

  if (!visible) return null

  function dismiss() {
    setVisible(false)
    try {
      window.localStorage.setItem(storageKey, 'true')
    } catch {
      // Private browsing: the tip will simply come back next time.
    }
  }

  return (
    <aside
      className={styles.tip + ' ' + className}
      aria-label="Astuce pour jouer en plein écran"
    >
      <span className={styles.phone} aria-hidden="true">
        📱
      </span>
      <p>
        Pour jouer en plein écran, touche{' '}
        <span className={styles.share} aria-hidden="true">
          {'\ue09a'}
        </span>{' '}
        <strong>Partager</strong>, puis{' '}
        <strong>« Sur l’écran d’accueil »</strong>.
      </p>
      <button
        type="button"
        className={styles.close}
        aria-label="Fermer l’astuce"
        onClick={dismiss}
      >
        ✕
      </button>
    </aside>
  )
}
