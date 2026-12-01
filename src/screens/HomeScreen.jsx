import { useEffect, useRef } from 'react'
import AudioSettings from '../components/AudioSettings.jsx'
import GameRules from '../components/GameRules.jsx'
import styles from './HomeScreen.module.css'

export default function HomeScreen({ backdrop, onPlay, audioSettings }) {
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current.focus()
  }, [])

  return (
    <main className={styles.screen} aria-label="Accueil">
      <div className={styles.ambient} aria-hidden="true">
        <img src={backdrop} alt="" width={1920} height={1080} />
      </div>
      <div className={styles.stage}>
        <div className={styles.scenery} aria-hidden="true">
          <img src={backdrop} alt="" width={1920} height={1080} />
        </div>
        <h1 ref={titleRef} tabIndex={-1} className={styles.visuallyHidden}>
          Maybe Tomorrow
        </h1>
        <button type="button" className={styles.play} onClick={onPlay}>
          Jouer
        </button>
      </div>
      <div
        className={styles.controls}
        role="group"
        aria-label="Commandes de l’accueil"
      >
        <AudioSettings
          {...audioSettings}
          triggerClassName={styles.iconButton}
          iconOnly
        />
        <GameRules triggerClassName={styles.iconButton} />
      </div>
    </main>
  )
}
