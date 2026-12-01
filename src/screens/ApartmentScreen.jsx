import { useEffect, useReducer, useRef, useState } from 'react'
import { getGameSoundCues } from '../audio/getGameSoundCues.js'
import MenuControls from '../components/MenuControls.jsx'
import MenuDialog from '../components/MenuDialog.jsx'
import { createRolls, gameReducer } from '../game/survival.js'
import ApartmentCharacter from './ApartmentCharacter.jsx'
import ApartmentNala from './ApartmentNala.jsx'
import EndingPanel from './EndingPanel.jsx'
import ExpeditionPanel from './ExpeditionPanel.jsx'
import styles from './ApartmentScreen.module.css'

const provisions = [
  { resource: 'food', label: 'Nourriture', icon: '🥫' },
  { resource: 'water', label: 'Eau', icon: '💧' },
  { resource: 'medicine', label: 'Soins', icon: '✚' },
]

export default function ApartmentScreen({
  backdrop,
  initialGame,
  audioSettings,
  playGameSounds,
  onQuit,
  onReplay,
  onCredits,
}) {
  const titleRef = useRef(null)
  const journalRef = useRef(null)
  const [game, dispatch] = useReducer(gameReducer, initialGame)
  const previousGame = useRef(game)
  const nextDayRef = useRef(null)
  const [endingOpen, setEndingOpen] = useState(false)

  // Let the last day show for a moment before the summary appears.
  useEffect(() => {
    if (!game.outcome) return
    const timer = window.setTimeout(() => setEndingOpen(true), 1400)
    return () => window.clearTimeout(timer)
  }, [game.outcome])

  useEffect(() => {
    titleRef.current.focus()
  }, [])

  useEffect(() => {
    journalRef.current.scrollTop = 0
  }, [game.day])

  useEffect(() => {
    if (previousGame.current === game) return

    const cues = getGameSoundCues(previousGame.current, game)
    previousGame.current = game
    playGameSounds(cues)
  }, [game, playGameSounds])

  function advanceDay() {
    dispatch({ type: 'next-day', rolls: createRolls() })
  }

  function spendProvision(characterId, resource) {
    dispatch({ type: 'use-provision', characterId, resource })
  }

  function comfort(characterId, type) {
    dispatch({ type, characterId })
  }

  return (
    <main className={styles.screen} aria-label="L’appartement">
      <div className={styles.scene} inert={endingOpen}>
        <RoomBackdrop className={styles.ambientBackdrop} src={backdrop} />
        <RoomBackdrop className={styles.backdrop} src={backdrop} />

        <header className={styles.toolbar}>
          <MenuDialog
            title="Quitter la partie"
            triggerClassName={'icon-button ' + styles.quitControl}
            iconOnly
            icon={<span className={styles.exitIcon} aria-hidden="true" />}
            onConfirm={onQuit}
            confirmLabel="Quitter"
          >
            <p className={styles.dialogCopy}>Tu reviendras à l’accueil.</p>
          </MenuDialog>
          <div className={styles.dayPanel}>
            <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
              Jour {game.day}
            </h1>
            <ul
              className={styles.stocks}
              aria-label="Provisions communes"
              role="list"
            >
              {provisions.map(({ resource, label, icon }) => (
                <li key={resource}>
                  <span aria-hidden="true">{icon}</span> {label}{' '}
                  <strong>{game.stock[resource]}</strong>
                </li>
              ))}
            </ul>
            {game.outcome ? null : (
              <ExpeditionPanel
                key={game.day}
                game={game}
                onStart={(expedition) =>
                  dispatch({ type: 'start-expedition', ...expedition })
                }
              />
            )}
          </div>
          <MenuControls
            className={styles.controls}
            label="Commandes de l’appartement"
            audioSettings={audioSettings}
          />
        </header>

        <ul className={styles.team} aria-label="Ton équipe" role="list">
          {game.characters.map((character) => (
            <ApartmentCharacter
              key={character.id}
              character={character}
              game={game}
              onUseProvision={spendProvision}
              onComfort={comfort}
            />
          ))}
        </ul>

        {game.nala ? (
          <ApartmentNala
            game={game}
            onFeed={() => dispatch({ type: 'feed-nala' })}
          />
        ) : null}

        <div
          ref={journalRef}
          className={styles.journal}
          role="log"
          aria-label="Journal de la journée"
          tabIndex={0}
        >
          <p className={styles.journalTitle}>Journal</p>
          <ul key={game.day}>
            {game.log.map((entry, index) => (
              <li key={index}>{entry}</li>
            ))}
          </ul>
        </div>

        <button
          ref={nextDayRef}
          type="button"
          data-game-action=""
          className={'game-button ' + styles.nextDay}
          onClick={game.outcome ? () => setEndingOpen(true) : advanceDay}
        >
          {game.outcome ? 'Voir le bilan' : 'Jour suivant'}
        </button>
      </div>

      {endingOpen ? (
        <EndingPanel
          game={game}
          onClose={() => {
            setEndingOpen(false)
            nextDayRef.current.focus()
          }}
          onReplay={onReplay}
          onCredits={onCredits}
          onHome={onQuit}
        />
      ) : null}
    </main>
  )
}

function RoomBackdrop({ className, src }) {
  return (
    <div className={className} aria-hidden="true">
      <img src={src} alt="" width={1920} height={1081} />
    </div>
  )
}
