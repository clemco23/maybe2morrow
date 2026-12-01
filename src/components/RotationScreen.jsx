import { useState } from 'react'
import { getInAppBrowser } from './displayMode.js'

// Link that asks the phone to open the game in its real browser.
function getBrowserLink(platform) {
  const { href, host, pathname, search } = window.location
  if (platform === 'android') {
    return (
      'intent://' +
      host +
      pathname +
      search +
      '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' +
      encodeURIComponent(href) +
      ';end'
    )
  }
  if (platform === 'ios') return 'x-safari-' + href
  return null
}

export default function RotationScreen({ titleRef }) {
  const [inApp] = useState(getInAppBrowser)

  return (
    <main className="rotation-screen">
      {inApp ? (
        <InAppCopy inApp={inApp} titleRef={titleRef} />
      ) : (
        <div className="rotation-copy">
          <span className="rotation-icon" aria-hidden="true">
            ↻
          </span>
          <h1 ref={titleRef} tabIndex={-1}>
            Passe en mode paysage
          </h1>
          <p>Tourne ton téléphone ou élargis la fenêtre pour jouer.</p>
        </div>
      )}
    </main>
  )
}

// Instagram and the like keep their browser in portrait, so turning the
// phone does nothing. The game has to open in Safari or Chrome.
function InAppCopy({ inApp, titleRef }) {
  const [copy, setCopy] = useState('idle')
  const browserLink = getBrowserLink(inApp.platform)
  const browser = inApp.platform === 'android' ? 'Chrome' : 'Safari'
  const menu = inApp.platform === 'android' ? '⋮' : '⋯'

  async function copyLink() {
    try {
      await window.navigator.clipboard.writeText(window.location.href)
      setCopy('done')
    } catch {
      setCopy('failed')
    }
  }

  return (
    <div className="rotation-copy">
      <span className="rotation-icon" aria-hidden="true">
        ↗
      </span>
      <h1 ref={titleRef} tabIndex={-1}>
        Ouvre le jeu dans ton navigateur
      </h1>
      <p>
        {inApp.name} garde l’écran en portrait : le jeu ne peut pas s’y afficher
        en paysage.
      </p>
      <p>
        Touche <strong>{menu}</strong> en haut à droite, puis{' '}
        <strong>« Ouvrir dans un navigateur externe »</strong>.
      </p>
      <div className="rotation-actions">
        {browserLink ? (
          <a className="secondary-button" href={browserLink}>
            Ouvrir dans {browser}
          </a>
        ) : null}
        <button type="button" className="secondary-button" onClick={copyLink}>
          {copy === 'done' ? 'Lien copié ✓' : 'Copier le lien'}
        </button>
      </div>
      {copy === 'failed' ? (
        <p className="rotation-link">{window.location.href}</p>
      ) : null}
    </div>
  )
}
