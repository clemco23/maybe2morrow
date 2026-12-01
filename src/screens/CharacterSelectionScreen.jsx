import { useEffect, useRef, useState } from 'react'
import MenuControls from '../components/MenuControls.jsx'
import { CHARACTERS, TEAM_SIZE } from '../game/characters.js'
import styles from './CharacterSelectionScreen.module.css'

export default function CharacterSelectionScreen({
  backdrop,
  audioSettings,
  onBack,
  onStart,
  onSelectionLimit,
}) {
  const [selectedIds, setSelectedIds] = useState([])
  const titleRef = useRef(null)
  const teamIsFull = selectedIds.length === TEAM_SIZE

  useEffect(() => {
    titleRef.current.focus()
  }, [])

  function toggleCharacter(id) {
    setSelectedIds((currentIds) => {
      if (currentIds.includes(id)) {
        return currentIds.filter((currentId) => currentId !== id)
      }

      return currentIds.length < TEAM_SIZE ? [...currentIds, id] : currentIds
    })
  }

  function startGame() {
    if (!teamIsFull) return

    const team = selectedIds.map((id) =>
      CHARACTERS.find((character) => character.id === id),
    )
    onStart(team)
  }

  return (
    <main className={styles.screen} aria-labelledby="selection-title">
      <div className={styles.ambient} aria-hidden="true">
        <img src={backdrop} alt="" width={1920} height={1080} />
      </div>

      <div className={styles.stage}>
        <img
          className={styles.scenery}
          src={backdrop}
          alt=""
          width={1920}
          height={1080}
        />

        <h1
          id="selection-title"
          ref={titleRef}
          tabIndex={-1}
          className={styles.title}
        >
          Forme ton équipe
        </h1>

        <section className={styles.board} aria-label="Personnages disponibles">
          <div className={styles.hint}>
            <p>Choisis {TEAM_SIZE} amis pour traverser le confinement</p>
            <p className={styles.count} role="status" aria-atomic="true">
              <span className={styles.slots} aria-hidden="true">
                {Array.from({ length: TEAM_SIZE }, (_, index) => (
                  <span
                    key={index}
                    className={styles.slot}
                    data-filled={index < selectedIds.length}
                  />
                ))}
              </span>
              <span className={styles.visuallyHidden}>
                {selectedIds.length} sur {TEAM_SIZE} sélectionnés
              </span>
            </p>
          </div>

          <ul className={styles.roster}>
            {CHARACTERS.map((character) => {
              const selected = selectedIds.includes(character.id)
              const unavailable = teamIsFull && !selected

              return (
                <li key={character.id}>
                  <CharacterCard
                    character={character}
                    order={selectedIds.indexOf(character.id) + 1}
                    selected={selected}
                    unavailable={unavailable}
                    onToggle={
                      unavailable
                        ? onSelectionLimit
                        : () => toggleCharacter(character.id)
                    }
                  />
                </li>
              )
            })}
          </ul>
        </section>

        <button
          type="button"
          className={'game-button ' + styles.start}
          disabled={!teamIsFull}
          onClick={startGame}
        >
          Commencer
        </button>
      </div>

      <button
        type="button"
        className={'icon-button ' + styles.back}
        aria-label="Retour à l’accueil"
        title="Retour à l’accueil"
        onClick={onBack}
      >
        <span className={styles.homeIcon} aria-hidden="true" />
      </button>

      <MenuControls
        className={styles.controls}
        label="Commandes de la sélection"
        audioSettings={audioSettings}
      />
    </main>
  )
}

function CharacterCard({ character, order, selected, unavailable, onToggle }) {
  return (
    <button
      type="button"
      className={styles.card}
      aria-pressed={selected}
      aria-disabled={unavailable}
      onClick={onToggle}
    >
      <span className={styles.figure}>
        <img
          className={styles.portrait}
          src={character.portrait}
          crossOrigin="anonymous"
          alt=""
          width={character.width}
          height={character.height}
        />
        {selected ? (
          <span className={styles.badge} aria-hidden="true">
            {order}
          </span>
        ) : null}
      </span>
      <span className={styles.name}>{character.name}</span>
    </button>
  )
}
