import { useEffect, useRef } from 'react'
import { DIFFICULTIES } from '../game/balance.js'
import { getCharacterPortrait, NALA_PORTRAIT } from '../game/characters.js'
import { getEnding } from '../game/endings.js'
import { isAlive } from '../game/survival.js'
import styles from './EndingPanel.module.css'

const fates = {
  healthy: 'En vie',
  sick: 'En vie',
  dead: 'Décès',
  missing: 'Sans nouvelles',
}

export default function EndingPanel({
  game,
  onClose,
  onReplay,
  onCredits,
  onHome,
}) {
  const titleRef = useRef(null)
  const survivors = game.characters.filter(isAlive)
  const lost = game.characters.filter((character) => !isAlive(character))
  const ending = getEnding({
    survivors: survivors.map(({ name }) => name),
    lost: lost.map(({ name }) => name),
    nalaAlive: Boolean(game.nala?.alive),
  })

  useEffect(() => {
    titleRef.current.focus()
  }, [])

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <section className={styles.panel}>
        <p className={styles.kicker}>
          {game.outcome === 'won'
            ? 'Fin du confinement'
            : 'Toute l’équipe a péri'}{' '}
          · Jour {game.day} · {DIFFICULTIES[game.difficulty].label}
        </p>
        <h2
          id="ending-title"
          ref={titleRef}
          tabIndex={-1}
          className={styles.title}
        >
          {ending.title}
        </h2>
        <p className={styles.text}>{ending.text}</p>

        <ul className={styles.team} aria-label="Le sort de l’équipe">
          {game.characters.map((character) => (
            <li key={character.id} data-fate={character.status}>
              <img
                src={getCharacterPortrait(character)}
                alt=""
                width={character.width}
                height={character.height}
              />
              <strong>{character.name}</strong>
              <span>{fates[character.status]}</span>
            </li>
          ))}
          {game.nala ? (
            <li data-fate={game.nala.alive ? 'healthy' : 'dead'} data-nala="">
              <img
                src={NALA_PORTRAIT.src}
                alt=""
                width={NALA_PORTRAIT.width}
                height={NALA_PORTRAIT.height}
              />
              <strong>Nala</strong>
              <span>{game.nala.alive ? 'En vie' : 'Décès'}</span>
            </li>
          ) : null}
        </ul>

        <p className={styles.score}>
          Survivants : <strong>{survivors.length}</strong> sur{' '}
          {game.characters.length}
        </p>

        <div className={styles.actions}>
          <button type="button" className="game-button" onClick={onReplay}>
            Rejouer
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onCredits}
          >
            Crédits
          </button>
          <button type="button" className="secondary-button" onClick={onHome}>
            Accueil
          </button>
          <button
            type="button"
            className={'secondary-button ' + styles.close}
            onClick={onClose}
          >
            Revoir l’appartement
          </button>
        </div>
      </section>
    </div>
  )
}
