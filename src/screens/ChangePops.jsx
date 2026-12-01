import styles from './ChangePops.module.css'

// Floating "+1 🥫" or "−2 💧" that rise and fade above what changed.
export default function ChangePops({ changes }) {
  if (!changes?.length) return null

  return (
    <span className={styles.pops} aria-hidden="true">
      {changes.map(({ key, icon, delta }) => (
        <span key={key} data-sign={delta > 0 ? 'up' : 'down'}>
          {delta > 0 ? '+' : '−'}
          {Math.abs(delta)} {icon}
        </span>
      ))}
    </span>
  )
}
