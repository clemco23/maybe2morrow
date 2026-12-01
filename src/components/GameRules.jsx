import MenuDialog from './MenuDialog.jsx'
import styles from './GameRules.module.css'

export default function GameRules({ triggerClassName }) {
  return (
    <MenuDialog
      title="Règles du jeu"
      triggerClassName={triggerClassName}
      iconOnly
      icon={<span aria-hidden="true">?</span>}
    >
      <dl className={styles.rules} tabIndex={0}>
        <div>
          <dt>Survivre au confinement</dt>
          <dd>
            Garde le plus d’amis possible en vie. Le confinement prend fin à une
            date inconnue entre les jours 15 et 55. Si toute l’équipe est
            perdue, la partie s’arrête.
          </dd>
        </div>
        <div>
          <dt>Gérer les provisions</dt>
          <dd>
            Sélectionne un personnage pour lui donner à boire, à manger ou pour
            le soigner. Toute l’équipe puise dans les mêmes provisions.
          </dd>
        </div>
        <div>
          <dt>Passer au jour suivant</dt>
          <dd>
            Chaque jour apporte au plus un incident : soif, faim, maladie,
            souris ou ennui. La difficulté choisie au départ règle leur
            fréquence. Vérifie le journal, puis prends soin de ton équipe.
          </dd>
        </div>
        <div>
          <dt>Surveiller les jauges</dt>
          <dd>
            Une jauge de nourriture ou d’eau à zéro est fatale. Une maladie
            devient mortelle à son troisième jour : un soin la guérit avant.
          </dd>
        </div>
        <div>
          <dt>Garder le moral</dt>
          <dd>
            L’ennui fait baisser le moral. À 0, un ami n’a plus la force de
            partir en expédition. Chaque jour, le groupe peut partager une seule
            activité : une partie de dames, possible tous les quatre jours, ou
            un câlin de Nala.
          </dd>
        </div>
        <div>
          <dt>Nala et les souris</dt>
          <dd>
            Une souris vole de la nourriture et peut exposer un ami, qui tombe
            malade le lendemain. Nala chasse les souris. Après deux captures,
            elle se repose : une portion relance sa chasse. Chaque capture lui
            coûte 1 point de nourriture, et la faim peut aussi la toucher. À 0,
            Nala meurt.
          </dd>
        </div>
        <div>
          <dt>Partir en expédition</dt>
          <dd>
            Au jour 4, puis tous les six jours, un ami ni malade ni en contact
            avec une souris, avec au moins 1 point de moral, peut partir trois
            jours chercher de l’eau, de la nourriture ou des soins. Le départ
            coûte 1 eau, sauf si le stock est vide : il part alors sans gourde.
            Il peut revenir avec le butin, les mains vides, ou ne jamais
            revenir.
          </dd>
        </div>
      </dl>
    </MenuDialog>
  )
}
