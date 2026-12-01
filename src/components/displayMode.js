// The game opened from the home screen already fills the whole screen.
export function isInstalled() {
  return (
    window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)')
      .matches || window.navigator.standalone === true
  )
}

// iPhone browsers have no fullscreen API, only the home screen.
export function canGoFullscreen() {
  return Boolean(document.fullscreenEnabled)
}
