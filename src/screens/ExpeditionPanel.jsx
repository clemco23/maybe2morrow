import { useState } from 'react'
import MenuDialog from '../components/MenuDialog.jsx'
import { DIFFICULTIES, EXPEDITION, START } from '../game/balance.js'
import {
  createRolls,
  expeditionCost,
  expeditionUnavailable,
  isAlive,
  isExpeditionDay,
  nextExpeditionDay,
  travelerBlocker,
} from '../game/survival.js'
import styles from './ExpeditionPanel.module.css'

const searches = [
  { seek: 'water', label: 'Eau', icon: '💧' },
  { seek: 'food', label: 'Nourriture', icon: '🥫' },
  { seek: 'medicine', label: 'Soins', icon: '✚' },
]

const lootLabels = {
  water: (min, max) => min + ' à ' + max + ' rations d’eau',
  food: (min, max) => min + ' à ' + max + ' portions de nourriture',
  medicine: (min) => min + ' soins',
}

// Suggest the provision that is proportionally the lowest.
function scarcestProvision(stock) {
  return searches
    .map(({ seek }) => seek)
    .sort((a, b) => stock[a] / START.stock[a] - stock[b] / START.stock[b])[0]
}

export default function ExpeditionPanel({ game, onStart }) {
  const [travelerId, setTravelerId] = useState(null)
  const [seek, setSeek] = useState(() => scarcestProvision(game.stock))
  const unavailable = expeditionUnavailable(game)
  const traveler = game.expedition
    ? game.characters.find(({ id }) => id === game.expedition.characterId)
    : null

  let label = '🎒 Prochaine sortie : jour ' + nextExpeditionDay(game.day + 1)
  if (traveler) {
    label =
      '🎒 ' + traveler.name + ' · retour jour ' + game.expedition.returnDay
  } else if (!unavailable) {
    label = '🎒 Expédition possible'
  } else if (isExpeditionDay(game.day) && !game.outcome) {
    // Today was an opportunity, but every friend has a reason to stay.
    label = '🎒 Personne ne peut partir'
  }

  return (
    <MenuDialog
      title="Expédition"
      triggerLabel={label.replace('🎒 ', 'Expédition : ')}
      triggerClassName={styles.trigger}
      icon={
        <span className={styles.label} data-ready={!unavailable}>
          {label}
        </span>
      }
      iconOnly
      onConfirm={
        unavailable
          ? undefined
          : () =>
              onStart({ characterId: travelerId, seek, rolls: createRolls() })
      }
      confirmLabel="Partir"
      confirmDisabled={!travelerId}
    >
      {unavailable ? (
        <ExpeditionStatus game={game} traveler={traveler} />
      ) : (
        <ExpeditionForm
          game={game}
          travelerId={travelerId}
          seek={seek}
          onTravelerChange={setTravelerId}
          onSeekChange={setSeek}
        />
      )}
    </MenuDialog>
  )
}

function ExpeditionStatus({ game, traveler }) {
  if (traveler) {
    const search = searches.find(({ seek }) => seek === game.expedition.seek)
    return (
      <p className={styles.copy}>
        {traveler.name} cherche {search.label.toLowerCase()}. Retour prévu au
        jour {game.expedition.returnDay}. L’issue restera inconnue jusque-là.
      </p>
    )
  }

  const reasons = isExpeditionDay(game.day)
    ? game.characters.filter(isAlive).map((character) => ({
        name: character.name,
        blocker: travelerBlocker(game, character),
      }))
    : []

  return (
    <>
      <p className={styles.copy}>
        {expeditionUnavailable(game)} Une expédition est possible au jour{' '}
        {EXPEDITION.firstDay}, puis tous les {EXPEDITION.interval} jours.
      </p>
      {reasons.length ? (
        <ul className={styles.copy}>
          {reasons.map(({ name, blocker }) => (
            <li key={name}>
              {name} : {blocker}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )
}

function ExpeditionForm({
  game,
  travelerId,
  seek,
  onTravelerChange,
  onSeekChange,
}) {
  const chances = DIFFICULTIES[game.difficulty].expedition
  const candidates = game.characters.filter(isAlive)

  return (
    <div className={styles.form}>
      <fieldset className={styles.group}>
        <legend>Qui part ?</legend>
        <div className={styles.travelers}>
          {candidates.map((character) => {
            const blocker = travelerBlocker(game, character)
            return (
              <label
                key={character.id}
                className={styles.option}
                data-disabled={Boolean(blocker)}
              >
                <input
                  type="radio"
                  name="traveler"
                  value={character.id}
                  disabled={Boolean(blocker)}
                  checked={travelerId === character.id}
                  onChange={() => onTravelerChange(character.id)}
                />
                <span>
                  {character.name}
                  {blocker ? <small>{blocker}</small> : null}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Que chercher ?</legend>
        <div className={styles.searches}>
          {searches.map(({ seek: value, label, icon }) => {
            const { min, max } = EXPEDITION.loot[value]
            return (
              <label key={value} className={styles.option}>
                <input
                  type="radio"
                  name="seek"
                  value={value}
                  checked={seek === value}
                  onChange={() => onSeekChange(value)}
                />
                <span>
                  <span aria-hidden="true">{icon}</span> {label}
                  <small>{lootLabels[value](min, max)}</small>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <p className={styles.summary}>
        <strong>Coût</strong>{' '}
        {expeditionCost(game.stock).water
          ? expeditionCost(game.stock).water + ' eau'
          : 'aucun, départ sans gourde'}{' '}
        · <strong>Retour</strong> jour {game.day + EXPEDITION.duration} ·{' '}
        <strong>{DIFFICULTIES[game.difficulty].label}</strong> {chances.loot} %
        avec le butin, {chances.empty} % les mains vides, {chances.lost} % de
        disparition
      </p>
    </div>
  )
}
