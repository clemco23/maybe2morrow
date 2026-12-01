import { useEffect, useRef } from 'react'
import styles from './CreditsScreen.module.css'

// The "Merci d'avoir joué" artwork already carries the team credits.
export default function CreditsScreen({ backdrop, onReplay, onHome }) {
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current.focus()
  }, [])

  return (
    <main className={styles.screen} aria-labelledby="credits-title">
      <div className={styles.ambient} aria-hidden="true">
        <img src={backdrop} alt="" width={1920} height={1080} />
      </div>
      <div className={styles.stage}>
        <img
          className={styles.scenery}
          src={backdrop}
          alt="Merci d’avoir joué. Rudy : chef de projet, directeur marketing et communication. Islem : graphic design, game design et level design. Chloé : graphic design, game design et character design. Adrien : sound design, trailer design et graphic design. Estelle : développement et intégration. Clément : développement et intégration."
          width={1920}
          height={1080}
        />
        <h1
          id="credits-title"
          ref={titleRef}
          tabIndex={-1}
          className={styles.visuallyHidden}
        >
          Crédits
        </h1>
        <div className={styles.actions}>
          <button type="button" className="game-button" onClick={onReplay}>
            Rejouer
          </button>
          <button
            type="button"
            className={'icon-button ' + styles.home}
            aria-label="Retour à l’accueil"
            title="Retour à l’accueil"
            onClick={onHome}
          >
            <span className={styles.homeIcon} aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  )
}
