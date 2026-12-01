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

// Apps that open links in their own browser, often locked in portrait.
const inAppBrowsers = [
  ['Instagram', /Instagram/i],
  ['Messenger', /Messenger|Orca-Android/i],
  ['Facebook', /FBAN|FBAV|FB_IAB|FBIOS/i],
  ['TikTok', /musical_ly|BytedanceWebview|TikTok/i],
  ['Snapchat', /Snapchat/i],
  ['LinkedIn', /LinkedInApp/i],
]

export function getInAppBrowser() {
  const agent = window.navigator.userAgent
  const match = inAppBrowsers.find(([, pattern]) => pattern.test(agent))
  if (!match) return null

  let platform = null
  if (/Android/i.test(agent)) platform = 'android'
  else if (/iPhone|iPad|iPod/i.test(agent)) platform = 'ios'
  return { name: match[0], platform }
}
