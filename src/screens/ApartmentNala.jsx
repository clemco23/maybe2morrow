import MenuDialog from '../components/MenuDialog.jsx'
import { NALA_PORTRAIT } from '../game/characters.js'
import { canFeedNala, NALA_MAX_FOOD, nalaIsResting } from '../game/survival.js'
import { Gauge } from './ApartmentCharacter.jsx'
import ChangePops from './ChangePops.jsx'
import styles from './ApartmentScreen.module.css'

function describeNala(game) {
  if (!game.nala.alive) return 'Nala n’a pas survécu.'
  if (nalaIsResting(game)) {
    return 'Nala se repose après deux captures. Une portion relancera sa chasse.'
  }
  return 'Nala chasse les souris qui s’approchent des réserves.'
}

// Feeding a resting Nala mainly restarts her hunt, even with a full gauge.
function feedLabel(game) {
  const hungry = game.nala.food < NALA_MAX_FOOD
  if (!nalaIsResting(game)) return 'Nourrir Nala · +1'
  return hungry ? 'Nourrir et relancer la chasse · +1' : 'Relancer la chasse'
}

export default function ApartmentNala({ game, onFeed, changes, version }) {
  const { alive, food } = game.nala

  return (
    <div
      className={styles.nala}
      data-alive={alive}
      data-pounce={game.today?.mouse === 'caught'}
    >
      <ChangePops key={version} changes={changes} />
      {alive ? (
        <div className={styles.gauges}>
          <Gauge
            icon="🥫"
            label="Nourriture de Nala"
            value={food}
            max={NALA_MAX_FOOD}
            low={2}
          />
          {nalaIsResting(game) ? (
            <span className={styles.exposed}>💤 Au repos</span>
          ) : null}
        </div>
      ) : null}

      <MenuDialog
        title="Nala"
        triggerClassName={styles.characterButton}
        iconOnly
        icon={
          <span key={game.day} className={styles.nalaAvatar}>
            <img
              src={NALA_PORTRAIT.src}
              alt=""
              width={NALA_PORTRAIT.width}
              height={NALA_PORTRAIT.height}
            />
          </span>
        }
      >
        <div className={styles.characterDetails}>
          <p>{describeNala(game)}</p>
          {alive ? (
            <>
              <p>
                Nourriture {food} / {NALA_MAX_FOOD}
              </p>
              <div className={styles.characterActions}>
                <button
                  type="button"
                  data-game-action=""
                  className="secondary-button"
                  disabled={!canFeedNala(game)}
                  onClick={onFeed}
                >
                  {feedLabel(game)}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </MenuDialog>
      <span className={styles.characterName}>Nala</span>
    </div>
  )
}
