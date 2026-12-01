const provisionCues = ['food', 'water', 'medicine']

export function getGameSoundCues(previous, current) {
  if (previous.day === current.day) {
    // Leaving on an expedition spends water without anyone drinking.
    if (!previous.expedition && current.expedition) return []
    return provisionCues.filter(
      (name) => current.stock[name] < previous.stock[name],
    )
  }

  const cues = ['day']
  if (previous.expedition && !current.expedition) {
    const traveler = current.characters.find(
      ({ id }) => id === previous.expedition.characterId,
    )
    cues.push(traveler.status === 'missing' ? 'death' : 'expeditionReturn')
  }
  for (const status of ['sick', 'dead']) {
    const changed = current.characters.some(
      (character, index) =>
        character.status === status &&
        previous.characters[index].status !== status,
    )
    if (changed) cues.push(status === 'dead' ? 'death' : 'sick')
  }

  return cues
}
