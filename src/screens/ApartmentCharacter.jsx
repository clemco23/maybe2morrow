import MenuDialog from '../components/MenuDialog.jsx'
import { getCharacterPortrait } from '../game/characters.js'
import {
  canCuddleNala,
  canPlayCheckers,
  canUseProvision,
  MAX_MORALE,
  MAX_NEED,
  nextCheckersDay,
} from '../game/survival.js'
import styles from './ApartmentScreen.module.css'

const actions = [
  { resource: 'food', label: 'Nourrir' },
  { resource: 'water', label: 'Hydrater' },
  { resource: 'medicine', label: 'Soigner' },
]

const statusLabels = {
  healthy: 'En bonne santé',
  dead: 'Décès',
}

function describeStatus(character) {
  if (character.status === 'sick') return 'Maladie · jour ' + character.sickDays
  if (character.exposed) return 'Exposé à une souris · tombera malade demain'
  return statusLabels[character.status]
}

function describeMorale(game) {
  if (game.outcome) return null
  if (game.moraleActionDay === game.day) {
    return 'Le groupe a déjà partagé une activité aujourd’hui.'
  }
  const checkersDay = nextCheckersDay(game)
  if (checkersDay > game.day) {
    return 'Prochaine partie de dames au jour ' + checkersDay + '.'
  }
  return null
}

export default function ApartmentCharacter({
  character,
  game,
  onUseProvision,
  onComfort,
}) {
  const portrait = getCharacterPortrait(character)
  const moraleHint = describeMorale(game)

  return (
    <li className={styles.character}>
      <div className={styles.gauges} hidden={character.status === 'dead'}>
        <Gauge
          icon="🥫"
          label={'Nourriture de ' + character.name}
          value={character.food}
          max={MAX_NEED}
          low={2}
        />
        <Gauge
          icon="💧"
          label={'Eau de ' + character.name}
          value={character.water}
          max={MAX_NEED}
          low={2}
        />
        <Gauge
          icon="🙂"
          label={'Moral de ' + character.name}
          value={character.morale}
          max={MAX_MORALE}
          low={1}
        />
        {character.exposed ? (
          <span className={styles.exposed}>⚠ Exposé</span>
        ) : null}
      </div>

      <MenuDialog
        title={character.name}
        triggerClassName={styles.characterButton}
        iconOnly
        icon={
          <span
            className={styles.avatar}
            style={{ '--portrait-mask': 'url("' + portrait + '")' }}
          >
            <span className={styles.castShadow} aria-hidden="true" />
            <img
              src={portrait}
              crossOrigin="anonymous"
              alt=""
              width={character.width}
              height={character.height}
            />
          </span>
        }
      >
        <div className={styles.characterDetails}>
          <p>{describeStatus(character)}</p>
          <p>
            Nourriture {character.food} / {MAX_NEED} · Eau {character.water} /{' '}
            {MAX_NEED} · Moral {character.morale} / {MAX_MORALE}
          </p>
          <div className={styles.characterActions}>
            {actions.map(({ resource, label }) => (
              <button
                key={resource}
                type="button"
                data-game-action=""
                className="secondary-button"
                disabled={!canUseProvision(game, character, resource)}
                onClick={() => onUseProvision(character.id, resource)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.characterActions}>
            <button
              type="button"
              data-game-action=""
              className="secondary-button"
              disabled={!canPlayCheckers(game, character)}
              onClick={() => onComfort(character.id, 'play-checkers')}
            >
              Partie de dames
            </button>
            {game.nala ? (
              <button
                type="button"
                data-game-action=""
                className="secondary-button"
                disabled={!canCuddleNala(game, character)}
                onClick={() => onComfort(character.id, 'cuddle-nala')}
              >
                Câlin de Nala
              </button>
            ) : null}
          </div>
          {moraleHint ? (
            <p className={styles.actionHint}>{moraleHint}</p>
          ) : null}
        </div>
      </MenuDialog>
      <span className={styles.characterName}>{character.name}</span>
    </li>
  )
}

export function Gauge({ icon, label, value, max, low }) {
  return (
    <span className={styles.needGauge}>
      <span aria-hidden="true">{icon}</span>
      <meter
        className={styles.meter}
        aria-label={label}
        min={0}
        max={max}
        low={low}
        optimum={max}
        value={value}
      />
    </span>
  )
}
