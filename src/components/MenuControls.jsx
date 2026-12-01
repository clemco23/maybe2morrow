import AudioSettings from './AudioSettings.jsx'
import GameRules from './GameRules.jsx'
import styles from './MenuControls.module.css'

export default function MenuControls({ audioSettings, label, className = '' }) {
  return (
    <div
      className={styles.controls + ' ' + className}
      role="group"
      aria-label={label}
    >
      <AudioSettings
        {...audioSettings}
        triggerClassName="icon-button"
        iconOnly
      />
      <GameRules triggerClassName="icon-button" />
    </div>
  )
}
