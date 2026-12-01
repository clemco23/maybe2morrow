import {
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  END_DAY,
  ILLNESS_FATAL_DAY,
  NALA,
  NEED_LOSS,
  START,
} from './balance.js'

export const MAX_NEED = START.need
export const MAX_MORALE = START.morale

// Enough random numbers for the longest day: event, target and loss, or
// mouse catch, exposure and target. The surplus is ignored.
export const ROLLS_PER_DAY = 6

export function createRolls(count = ROLLS_PER_DAY, random = Math.random) {
  return Array.from({ length: count }, () => random())
}

// Consumes the provided rolls in order, so a day can be replayed exactly.
function createDice(rolls) {
  let index = 0

  function roll() {
    if (index >= rolls.length) throw new Error('Not enough rolls for this day')
    return rolls[index++]
  }

  return {
    pick: (items) => items[Math.floor(roll() * items.length)],
    between: (min, max) => min + Math.floor(roll() * (max - min + 1)),
    chance: (percent) => roll() * 100 < percent,
    draw: (table) => {
      const value = roll() * 100
      let total = 0
      for (const [key, percent] of Object.entries(table)) {
        total += percent
        if (value < total) return key
      }
      return Object.keys(table).at(-1)
    },
  }
}

export function isAlive(character) {
  return character.status === 'healthy' || character.status === 'sick'
}

export function isPresent(game, character) {
  return isAlive(character) && game.expedition?.characterId !== character.id
}

export function createGame(
  team,
  { difficulty = DEFAULT_DIFFICULTY, adoptNala = false } = {},
  rolls = createRolls(1),
) {
  if (!DIFFICULTIES[difficulty]) throw new Error('Unknown difficulty')

  const dice = createDice(rolls)
  const log = ['La partie commence. Les jauges de l’équipe sont pleines.']
  if (adoptNala) {
    log.push('Nala rejoint l’appartement contre deux portions de nourriture.')
  }

  return {
    day: 1,
    lastDay: dice.between(END_DAY.earliest, END_DAY.latest),
    difficulty,
    outcome: null,
    stock: {
      ...START.stock,
      food: START.stock.food - (adoptNala ? NALA.adoptionCost : 0),
    },
    characters: team.map((character) => ({
      ...character,
      food: MAX_NEED,
      water: MAX_NEED,
      morale: MAX_MORALE,
      status: 'healthy',
      sickDays: 0,
      exposed: false,
    })),
    nala: adoptNala ? { alive: true, food: NALA.food, captures: 0 } : null,
    // Lot 3: { characterId, seek, returnDay, outcome } while a friend is out.
    expedition: null,
    // Lot 2: last day of a checkers game and of any morale action.
    lastCheckersDay: null,
    moraleActionDay: null,
    log,
  }
}

export function canUseProvision(game, character, resource) {
  if (
    !character ||
    !isPresent(game, character) ||
    game.outcome ||
    !(game.stock[resource] > 0)
  ) {
    return false
  }

  return resource === 'medicine'
    ? character.status === 'sick'
    : character[resource] < MAX_NEED
}

function spendProvision(game, characterId, resource) {
  const character = game.characters.find(({ id }) => id === characterId)
  if (!canUseProvision(game, character, resource)) return game

  const treated =
    resource === 'medicine'
      ? { ...character, status: 'healthy', sickDays: 0 }
      : { ...character, [resource]: character[resource] + 1 }

  const messages = {
    food: character.name + ' mange une portion.',
    water: character.name + ' boit une ration d’eau.',
    medicine: character.name + ' est de nouveau en bonne santé.',
  }

  return {
    ...game,
    stock: { ...game.stock, [resource]: game.stock[resource] - 1 },
    characters: updateCharacter(game.characters, treated),
    log: [...game.log, messages[resource]],
  }
}

function updateCharacter(characters, updated) {
  return characters.map((character) =>
    character.id === updated.id ? updated : character,
  )
}

// Step 1. Lot 3 resolves the expedition that reaches its return day.
function resolveReturns(game) {
  return game
}

// Step 2. Exposures from yesterday break out and illnesses move forward.
// Illness does not progress for a friend who is away.
function advanceHealth(game, log) {
  const characters = game.characters.map((character) => {
    if (!isPresent(game, character)) return character

    if (character.status === 'sick') {
      const sickDays = character.sickDays + 1
      if (sickDays < ILLNESS_FATAL_DAY) return { ...character, sickDays }

      log.push(character.name + ' n’a pas survécu à la maladie.')
      return { ...character, status: 'dead', sickDays }
    }

    if (character.exposed) {
      log.push(character.name + ' tombe malade.')
      return { ...character, status: 'sick', sickDays: 1, exposed: false }
    }

    return character
  })

  return { ...game, characters }
}

// Step 3. Exactly one draw per day. Without an eligible target the day
// passes without a new incident and nothing is drawn again.
function resolveEvent(game, dice, log) {
  const settings = DIFFICULTIES[game.difficulty]
  const event = dice.draw(settings.events)
  return dailyEvents[event](game, dice, log, settings)
}

function noIncident(game, log) {
  log.push('Aucun nouvel incident aujourd’hui.')
  return game
}

function loseNeed(resource) {
  return (game, dice, log) => {
    const friends = game.characters.filter((character) =>
      isPresent(game, character),
    )
    const nalaCanBeHit = resource === 'food' && game.nala?.alive
    const targets = nalaCanBeHit ? [...friends, 'nala'] : friends
    if (!targets.length) return noIncident(game, log)

    const target = dice.pick(targets)
    const loss = dice.between(NEED_LOSS.min, NEED_LOSS.max)
    const label = resource === 'food' ? ' de nourriture.' : ' d’eau.'

    if (target === 'nala') {
      const food = Math.max(0, game.nala.food - loss)
      log.push(describeLoss('Nala', game.nala.food - food, label))
      if (food === 0) log.push('Nala n’a pas survécu à cette journée.')
      return { ...game, nala: { ...game.nala, food, alive: food > 0 } }
    }

    const remaining = Math.max(0, target[resource] - loss)
    log.push(describeLoss(target.name, target[resource] - remaining, label))
    if (remaining === 0) {
      log.push(target.name + ' n’a pas survécu à cette journée.')
    }

    return {
      ...game,
      characters: updateCharacter(game.characters, {
        ...target,
        [resource]: remaining,
        status: remaining === 0 ? 'dead' : target.status,
      }),
    }
  }
}

function describeLoss(name, loss, label) {
  return name + ' perd ' + loss + (loss === 1 ? ' point' : ' points') + label
}

function healthyAndUnexposed(game) {
  return game.characters.filter(
    (character) =>
      isPresent(game, character) &&
      character.status === 'healthy' &&
      !character.exposed,
  )
}

const dailyEvents = {
  waterLoss: loseNeed('water'),
  foodLoss: loseNeed('food'),

  illness(game, dice, log) {
    const targets = healthyAndUnexposed(game)
    if (!targets.length) return noIncident(game, log)

    const target = dice.pick(targets)
    log.push(target.name + ' tombe malade.')
    return {
      ...game,
      characters: updateCharacter(game.characters, {
        ...target,
        status: 'sick',
        sickDays: 1,
      }),
    }
  },

  boredom(game, dice, log) {
    const targets = game.characters.filter(
      (character) => isPresent(game, character) && character.morale > 0,
    )
    if (!targets.length) return noIncident(game, log)

    const target = dice.pick(targets)
    log.push(target.name + ' s’ennuie et perd 1 point de moral.')
    return {
      ...game,
      characters: updateCharacter(game.characters, {
        ...target,
        morale: target.morale - 1,
      }),
    }
  },

  mouse(game, dice, log, settings) {
    const nala = game.nala
    const hunting = nala?.alive && nala.captures < NALA.capturesBeforeRest
    if (hunting && dice.chance(settings.nalaCatch)) {
      const captures = nala.captures + 1
      log.push(
        'Une souris surgit. Nala l’attrape avant qu’elle n’atteigne les réserves.',
      )
      if (captures === NALA.capturesBeforeRest) {
        log.push(
          'Nala se repose. Une portion de nourriture relancera sa chasse.',
        )
      }
      return { ...game, nala: { ...nala, captures } }
    }

    let next = game
    if (game.stock.food > 0) {
      log.push('Une souris s’échappe avec une portion de nourriture.')
      next = { ...game, stock: { ...game.stock, food: game.stock.food - 1 } }
    } else {
      log.push('Une souris fouille le garde-manger vide.')
    }

    if (!dice.chance(settings.mouseExposure)) return next

    const targets = healthyAndUnexposed(next)
    if (!targets.length) return next

    const target = dice.pick(targets)
    log.push(target.name + ' a été en contact avec la souris.')
    return {
      ...next,
      characters: updateCharacter(next.characters, {
        ...target,
        exposed: true,
      }),
    }
  },

  // Lot 4 replaces this sentence with the eighteen shuffled scenes.
  anecdote(game, dice, log) {
    const targets = game.characters.filter((character) =>
      isPresent(game, character),
    )
    if (!targets.length) return noIncident(game, log)

    log.push(dice.pick(targets).name + ' passe une journée tranquille.')
    return game
  },

  calm(game, dice, log) {
    log.push('La journée est calme.')
    return game
  },
}

// Step 4. Count the survivors and check whether the game is over.
function closeDay(game, log) {
  const survivors = game.characters.filter(isAlive).length
  let outcome = null

  if (survivors === 0) {
    outcome = 'lost'
    log.unshift('Toute l’équipe a péri. La partie est terminée.')
  } else if (game.day >= game.lastDay) {
    outcome = 'won'
    log.unshift(
      'Le confinement est terminé. Survivants : ' +
        survivors +
        ' sur ' +
        game.characters.length +
        '.',
    )
  }

  return { ...game, outcome, log }
}

function nextDay(game, rolls) {
  if (game.outcome) return game

  const dice = createDice(rolls)
  const log = []
  let state = { ...game, day: game.day + 1 }

  state = resolveReturns(state, dice, log)
  state = advanceHealth(state, log)
  state = resolveEvent(state, dice, log)
  return closeDay(state, log)
}

export function gameReducer(game, action) {
  if (action.type === 'use-provision') {
    return spendProvision(game, action.characterId, action.resource)
  }
  if (action.type === 'next-day') return nextDay(game, action.rolls)

  return game
}
