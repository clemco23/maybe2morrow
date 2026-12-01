import { useEffect, useRef } from 'react'
import styles from './LoadingScreen.module.css'

const messages = {
  intro: 'Chargement de l’introduction…',
  home: 'Chargement de l’accueil…',
  selection: 'Chargement des personnages…',
  apartment: 'Chargement de l’appartement…',
  credits: 'Chargement des crédits…',
}

export default function LoadingScreen({
  destination,
  failed,
  onRetry,
  onBack,
}) {
  const statusRef = useRef(null)

  useEffect(() => {
    statusRef.current.focus()
  }, [destination, failed])

  return (
    <main className={styles.screen}>
      <div className={styles.panel}>
        <p className={styles.title}>Maybe Tomorrow</p>
        <p
          ref={statusRef}
          className={styles.status}
          role="status"
          tabIndex={-1}
        >
          {failed ? 'Le chargement a échoué.' : messages[destination]}
        </p>
        {failed ? (
          <div className={styles.actions}>
            {onBack ? (
              <button
                type="button"
                className="secondary-button"
                onClick={onBack}
              >
                Retour
              </button>
            ) : null}
            <button
              type="button"
              className="secondary-button"
              onClick={onRetry}
            >
              Réessayer
            </button>
          </div>
        ) : (
          <div className={styles.track} aria-hidden="true" />
        )}
      </div>
    </main>
  )
}
