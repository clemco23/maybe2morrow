import { useEffect, useReducer, useRef, useState } from 'react'
import { getGameSoundCues } from '../audio/getGameSoundCues.js'
import MenuControls from '../components/MenuControls.jsx'
import MenuDialog from '../components/MenuDialog.jsx'
import { EXPEDITION } from '../game/balance.js'
import {
  createRolls,
  gameReducer,
  isWaitingForReturn,
} from '../game/survival.js'
import ApartmentCharacter from './ApartmentCharacter.jsx'
import ApartmentNala from './ApartmentNala.jsx'
import ChangePops from './ChangePops.jsx'
import EndingPanel from './EndingPanel.jsx'
import ExpeditionPanel from './ExpeditionPanel.jsx'
import { getGameChanges } from './gameChanges.js'
import MouseRun from './MouseRun.jsx'
import styles from './ApartmentScreen.module.css'

// Keeps the previous state so the screen can animate what just changed.
function trackGame(state, action) {
  const game = gameReducer(state.game, action)
  if (game === state.game) return state
  return { game, previous: state.game, version: state.version + 1 }
}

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
  const [{ game, previous, version }, dispatch] = useReducer(trackGame, {
    game: initialGame,
    previous: null,
    version: 0,
  })
  const changes = getGameChanges(previous, game)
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

  const waiting = isWaitingForReturn(game)
  const traveler = waiting
    ? game.characters.find(({ id }) => id === game.expedition.characterId)
    : null

  function advanceDay() {
    if (waiting) {
      dispatch({
        type: 'wait-for-return',
        rollsByDay: Array.from({ length: EXPEDITION.duration }, () =>
          createRolls(),
        ),
      })
      return
    }
    dispatch({ type: 'next-day', rolls: createRolls() })
  }

  let nextDayLabel = 'Jour suivant'
  if (game.outcome) nextDayLabel = 'Voir le bilan'
  else if (waiting) nextDayLabel = 'Attendre ' + traveler.name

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
              <span key={game.day} className={styles.dayText}>
                Jour {game.day}
              </span>
            </h1>
            <ul
              className={styles.stocks}
              aria-label="Provisions communes"
              role="list"
            >
              {provisions.map(({ resource, label, icon }) => (
                <li key={resource}>
                  <span aria-hidden="true">{icon}</span>{' '}
                  <span className={styles.stockLabel}>{label}</span>{' '}
                  <strong>{game.stock[resource]}</strong>
                  <ChangePops
                    key={version}
                    changes={changes.stock.filter(
                      ({ key }) => key === resource,
                    )}
                  />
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
              changes={changes.characters[character.id]}
              version={version}
            />
          ))}
        </ul>

        {game.nala ? (
          <ApartmentNala
            game={game}
            changes={changes.nala}
            version={version}
            onFeed={() => dispatch({ type: 'feed-nala' })}
          />
        ) : null}

        {game.today?.mouse ? (
          <MouseRun key={game.day} outcome={game.today.mouse} />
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
          {nextDayLabel}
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
