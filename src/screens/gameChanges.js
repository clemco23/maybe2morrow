const needs = [
  ['food', '🥫'],
  ['water', '💧'],
  ['morale', '🙂'],
]

const provisions = {
  food: '🥫',
  water: '💧',
  medicine: '✚',
}

// What moved between two states of the game, for the floating "+1" and "−2".
export function getGameChanges(previous, game) {
  const changes = { characters: {}, stock: [], nala: [] }
  if (!previous || previous === game) return changes

  game.characters.forEach((character, index) => {
    const before = previous.characters[index]
    const moved = needs
      .filter(([key]) => character[key] !== before[key])
      .map(([key, icon]) => ({
        key,
        icon,
        delta: character[key] - before[key],
      }))
    if (moved.length) changes.characters[character.id] = moved
  })

  changes.stock = Object.entries(provisions)
    .filter(([key]) => game.stock[key] !== previous.stock[key])
    .map(([key, icon]) => ({
      key,
      icon,
      delta: game.stock[key] - previous.stock[key],
    }))

  if (game.nala && previous.nala && game.nala.food !== previous.nala.food) {
    changes.nala = [
      { key: 'food', icon: '🥫', delta: game.nala.food - previous.nala.food },
    ]
  }

  return changes
}
