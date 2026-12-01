import {
  CHARACTERS,
  getCharacterPortrait,
  MOUSE_SPRITE,
  NALA_PORTRAIT,
} from '../game/characters.js'

const setPath = import.meta.env.BASE_URL + 'assets/set/'
const backgrounds = {
  home: 'landingpage',
  selection: 'perso-selected',
  apartment: 'background',
  credits: 'end',
}

async function decodeImage(url, crossOrigin) {
  const image = new Image()
  if (crossOrigin) image.crossOrigin = crossOrigin
  image.src = url
  await image.decode()
  return image
}

export async function loadScreenAssets(name, game) {
  const background = backgrounds[name]
  const small = window.innerWidth * window.devicePixelRatio <= 1200
  const backdrop = background
    ? setPath + background + (small ? '-web-960.webp' : '-web.webp')
    : undefined
  const sources = [setPath + 'button.webp']
  const portraits = []

  if (backdrop) sources.push(backdrop)
  if (name === 'selection') {
    portraits.push(...CHARACTERS.map(({ portrait }) => portrait))
    sources.push(NALA_PORTRAIT.src)
  }
  if (name === 'apartment') {
    sources.push(MOUSE_SPRITE.src)
    if (game.nala) sources.push(NALA_PORTRAIT.src)
    for (const character of game.characters) {
      portraits.push(
        character.portrait,
        getCharacterPortrait({ ...character, status: 'sick' }),
        getCharacterPortrait({ ...character, status: 'dead' }),
      )
    }
  }

  const fontLoads = [
    document.fonts.load('1em Rubik'),
    document.fonts.load('900 1em "Londrina Solid"'),
  ]
  if (name === 'intro') {
    fontLoads.push(
      document.fonts.load('1em "Game Icons"', '\uf04b\uf028\uf6a9\uf051'),
    )
  }
  if (name === 'home') {
    // Share pictogram of the tip for iPhone players.
    fontLoads.push(document.fonts.load('1em "Game Icons"', '\ue09a'))
  }
  if (name === 'selection' || name === 'credits') {
    fontLoads.push(document.fonts.load('1em "Game Icons"', '\uf015'))
  }
  const [images] = await Promise.all([
    Promise.all([
      ...sources.map((url) => decodeImage(url)),
      // Use the same request mode as the CSS masks for the cast shadows.
      ...portraits.map((url) => decodeImage(url, 'anonymous')),
    ]),
    ...fontLoads,
  ])

  // Keep the decoded images referenced while the destination is displayed.
  return { backdrop, images }
}
