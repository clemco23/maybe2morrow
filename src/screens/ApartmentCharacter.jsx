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
import ChangePops from './ChangePops.jsx'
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

function describeStatus(character, game) {
  if (character.status === 'missing') {
    return 'Sans nouvelles depuis son départ en expédition.'
  }
  if (game.expedition?.characterId === character.id) {
    return 'En expédition · retour prévu au jour ' + game.expedition.returnDay
  }
  if (character.status === 'sick') return 'Maladie · jour ' + character.sickDays
  if (character.exposed) {
    return 'Contact avec une souris · tombera malade demain'
  }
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
  changes,
  version,
}) {
  const portrait = getCharacterPortrait(character)
  const moraleHint = describeMorale(game)
  const away = game.expedition?.characterId === character.id
  const gone = character.status === 'dead' || character.status === 'missing'

  return (
    <li
      className={styles.character}
      data-away={away}
      data-missing={character.status === 'missing'}
      data-status={character.status}
    >
      <ChangePops key={version} changes={changes} />
      {character.status === 'missing' ? (
        <span className={styles.awayTag}>❔ Sans nouvelles</span>
      ) : null}
      {away ? (
        <span className={styles.awayTag}>
          🎒 Retour jour {game.expedition.returnDay}
        </span>
      ) : null}
      <div className={styles.gauges} hidden={gone || away}>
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
          <span className={styles.exposed}>⚠ Contact souris</span>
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
          <p>{describeStatus(character, game)}</p>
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
