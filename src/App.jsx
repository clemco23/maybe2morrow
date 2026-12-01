import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useGameAudio } from './audio/useGameAudio.js'
import AudioSettings from './components/AudioSettings.jsx'
import { createGame } from './game/survival.js'
import IntroScreen from './screens/IntroScreen.jsx'
import LoadingScreen from './screens/LoadingScreen.jsx'
import { loadScreenAssets } from './screens/screenAssets.js'

const screenLoaders = {
  intro: async () => ({ default: IntroScreen }),
  home: () => import('./screens/HomeScreen.jsx'),
  selection: () => import('./screens/CharacterSelectionScreen.jsx'),
  apartment: () => import('./screens/ApartmentScreen.jsx'),
}

const landscapeQuery = '(orientation: landscape)'

function subscribeToOrientation(onChange) {
  const orientation = window.matchMedia(landscapeQuery)
  orientation.addEventListener('change', onChange)
  return () => orientation.removeEventListener('change', onChange)
}

function isLandscape() {
  return window.matchMedia(landscapeQuery).matches
}

export default function App() {
  const landscape = useSyncExternalStore(subscribeToOrientation, isLandscape)
  const [hasEnteredLandscape, setHasEnteredLandscape] = useState(landscape)
  const [current, setCurrent] = useState(null)
  const [destination, setDestination] = useState({ name: 'intro' })
  const [loadFailed, setLoadFailed] = useState(false)
  const menuRef = useRef(null)
  const rotationTitleRef = useRef(null)
  const {
    settings,
    updateSettings,
    handleClick,
    playMenuError,
    playGameSounds,
    stopGameSounds,
  } = useGameAudio()
  const audioSettings = { settings, onChange: updateSettings }

  if (landscape && !hasEnteredLandscape) {
    setHasEnteredLandscape(true)
  }

  useEffect(() => {
    if (!landscape) {
      menuRef.current?.querySelector('dialog[open]')?.close()
      rotationTitleRef.current?.focus()
    }
  }, [landscape])

  useEffect(() => {
    if (!landscape || !destination) return

    const { name, game } = destination
    const startedAt = performance.now()
    let active = true
    let revealTimer

    function fail() {
      if (!active) return
      active = false
      clearTimeout(deadline)
      setLoadFailed(true)
    }

    const deadline = window.setTimeout(fail, 20000)
    Promise.all([screenLoaders[name](), loadScreenAssets(name, game)]).then(
      ([{ default: Screen }, assets]) => {
        if (!active) return
        clearTimeout(deadline)
        revealTimer = window.setTimeout(
          () => {
            setCurrent({ name, Screen, assets, game })
            setDestination(null)
          },
          Math.max(0, 280 - (performance.now() - startedAt)),
        )
      },
      fail,
    )

    return () => {
      active = false
      clearTimeout(deadline)
      clearTimeout(revealTimer)
    }
  }, [landscape, destination])

  function goTo(name, game) {
    setLoadFailed(false)
    setDestination({ name, game })
  }

  function enterApartment(selectedTeam) {
    goTo('apartment', createGame(selectedTeam, Math.random()))
  }

  function quitApartment() {
    stopGameSounds()
    goTo('home')
  }

  function renderScreen() {
    if (!current) return null
    const { name, Screen, assets, game } = current

    switch (name) {
      case 'intro':
        return (
          <Screen
            landscape={landscape && !destination}
            onSkip={(event) => {
              handleClick(event)
              goTo('home')
            }}
            onFinish={() => goTo('home')}
          />
        )
      case 'home':
        return (
          <Screen
            backdrop={assets.backdrop}
            onPlay={() => goTo('selection')}
            audioSettings={audioSettings}
          />
        )
      case 'selection':
        return (
          <>
            <AudioSettings {...audioSettings} />
            <Screen
              backdrop={assets.backdrop}
              onBack={() => goTo('home')}
              onStart={enterApartment}
              onSelectionLimit={playMenuError}
            />
          </>
        )
      case 'apartment':
        return (
          <Screen
            backdrop={assets.backdrop}
            initialGame={game}
            audioSettings={audioSettings}
            playGameSounds={playGameSounds}
            onQuit={quitApartment}
          />
        )
    }
  }

  return (
    <>
      {landscape ? null : (
        <main className="rotation-screen">
          <div className="rotation-copy">
            <span className="rotation-icon" aria-hidden="true">
              ↻
            </span>
            <h1 ref={rotationTitleRef} tabIndex={-1}>
              Passe en mode paysage
            </h1>
            <p>Tourne ton téléphone ou élargis la fenêtre pour jouer.</p>
          </div>
        </main>
      )}

      {hasEnteredLandscape ? (
        <div
          ref={menuRef}
          className="menu"
          hidden={!landscape}
          inert={!landscape}
          onClickCapture={current?.name === 'intro' ? undefined : handleClick}
        >
          <div hidden={Boolean(destination)} inert={Boolean(destination)}>
            {renderScreen()}
          </div>
          {destination ? (
            <LoadingScreen
              destination={destination.name}
              failed={loadFailed}
              onRetry={() => goTo(destination.name, destination.game)}
              onBack={current ? () => setDestination(null) : undefined}
            />
          ) : null}
        </div>
      ) : null}
    </>
  )
}
