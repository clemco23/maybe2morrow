const assetsDirectory = import.meta.env.BASE_URL + 'assets/'
const portraitDirectory = assetsDirectory + 'normal/'

export const TEAM_SIZE = 4

export const CHARACTERS = [
  {
    id: 'adrien',
    name: 'Adrien',
    portrait: portraitDirectory + 'adrien.webp',
    width: 201,
    height: 379,
  },
  {
    id: 'clement',
    name: 'Clément',
    portrait: portraitDirectory + 'clément.webp',
    width: 168,
    height: 378,
  },
  {
    id: 'estelle',
    name: 'Estelle',
    portrait: portraitDirectory + 'estelle.webp',
    width: 201,
    height: 380,
  },
  {
    id: 'islem',
    name: 'Islem',
    portrait: portraitDirectory + 'islem.webp',
    width: 251,
    height: 379,
  },
  {
    id: 'rudy',
    name: 'Rudy',
    portrait: portraitDirectory + 'rudy.webp',
    width: 186,
    height: 378,
  },
  {
    id: 'zely',
    name: 'Zély',
    portrait: portraitDirectory + 'zély.webp',
    width: 200,
    height: 377,
  },
]

// Nala, cut out from the cat on the home screen billboard.
export const NALA_PORTRAIT = {
  src: portraitDirectory + 'nala.webp',
  width: 273,
  height: 320,
}

// The mouse from the home screen billboard, facing right.
export const MOUSE_SPRITE = {
  src: assetsDirectory + 'set/mouse.webp',
  width: 189,
  height: 180,
}

export function getCharacterPortrait(character) {
  // A missing friend keeps the usual portrait, greyed out by the screen.
  if (character.status === 'healthy' || character.status === 'missing') {
    return character.portrait
  }

  const folder = character.status === 'sick' ? 'sick' : 'death'
  const filename = character.portrait.split('/').at(-1)
  return (
    assetsDirectory + folder + '/' + filename.replace('.webp', folder + '.webp')
  )
}
