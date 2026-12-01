import { useEffect, useRef } from 'react'
import InstallTip from '../components/InstallTip.jsx'
import MenuControls from '../components/MenuControls.jsx'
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
      <MenuControls
        className={styles.controls}
        label="Commandes de l’accueil"
        audioSettings={audioSettings}
      />
      <InstallTip className={styles.installTip} />
    </main>
  )
}
