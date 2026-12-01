import { useState } from 'react'
import { MOUSE_SPRITE } from '../game/characters.js'
import styles from './MouseRun.module.css'

// A mouse crosses the floor on the day it shows up. It either runs off
// with a portion of food, or rushes towards Nala and vanishes in a puff.
export default function MouseRun({ outcome }) {
  const [done, setDone] = useState(false)
  if (done) return null

  return (
    <div
      className={styles.track}
      data-outcome={outcome}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setDone(true)
      }}
    >
      <span className={styles.runner}>
        <img
          className={styles.mouse}
          src={MOUSE_SPRITE.src}
          alt=""
          width={MOUSE_SPRITE.width}
          height={MOUSE_SPRITE.height}
        />
        {outcome === 'escaped' ? <span className={styles.loot}>🥫</span> : null}
      </span>
      {outcome === 'caught' ? <span className={styles.puff} /> : null}
    </div>
  )
}
