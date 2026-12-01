import { ANECDOTES } from './anecdotes.js'
import {
  CHECKERS_COOLDOWN,
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  END_DAY,
  EXPEDITION,
  ILLNESS_FATAL_DAY,
  NALA,
  NEED_LOSS,
  START,
} from './balance.js'

export const MAX_NEED = START.need
export const MAX_MORALE = START.morale
export const NALA_MAX_FOOD = NALA.food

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
    // { characterId, seek, departDay, returnDay, outcome, amount } while a
    // friend is out. The outcome stays secret until the return.
    expedition: null,
    // Last day of a checkers game and of any morale action.
    lastCheckersDay: null,
    // Indexes of the anecdotes already told since the last full cycle.
    usedAnecdotes: [],
    // What the daily draw produced, for the screen to animate.
    today: null,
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

// Step 1. The expedition that reaches its return day comes home first, so
// the returning friend can be hit by the event of the day.
function resolveReturns(game, dice, log) {
  if (!game.expedition || game.day < game.expedition.returnDay) return game
  return settleExpedition(game, log, false)
}

const lootLabels = {
  food: (amount) => amount + ' portions de nourriture',
  water: (amount) => amount + ' rations d’eau',
  medicine: (amount) => amount + ' soins',
}

// Reveals the outcome drawn at departure.
function settleExpedition(game, log, confinementOver) {
  const { characterId, seek, outcome, amount } = game.expedition
  const traveler = game.characters.find(({ id }) => id === characterId)
  const settled = { ...game, expedition: null }

  if (outcome === 'lost') {
    log.push(
      'On reste sans nouvelles de ' +
        traveler.name +
        ' depuis son départ en expédition.',
    )
    return {
      ...settled,
      characters: updateCharacter(game.characters, {
        ...traveler,
        status: 'missing',
      }),
    }
  }

  const intro = confinementOver
    ? traveler.name + ' rentre à la fin du confinement'
    : traveler.name + ' est de retour d’expédition'
  if (outcome === 'empty') {
    log.push(intro + ', les mains vides.')
    return settled
  }

  log.push(intro + ' avec ' + lootLabels[seek](amount) + '.')
  return {
    ...settled,
    stock: { ...game.stock, [seek]: game.stock[seek] + amount },
  }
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
  const state = dailyEvents[event](game, dice, log, settings)
  return { state, event }
}

const NO_INCIDENT = 'Aucun nouvel incident aujourd’hui.'

function noIncident(game, log) {
  log.push(NO_INCIDENT)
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
      // Each capture tires Nala and costs her food points.
      const captures = nala.captures + 1
      const food = Math.max(0, nala.food - NALA.captureCost)
      log.push(
        'Une souris surgit. Nala l’attrape avant qu’elle n’atteigne les réserves, mais perd 1 point de nourriture.',
      )
      if (food === 0) {
        log.push('Épuisée, Nala n’a pas survécu à cette chasse.')
      } else if (captures === NALA.capturesBeforeRest) {
        log.push(
          'Nala se repose. Une portion de nourriture relancera sa chasse.',
        )
      }
      return {
        ...game,
        nala: { ...nala, captures, food, alive: food > 0 },
        today: { mouse: 'caught' },
      }
    }

    let next = { ...game, today: { mouse: 'escaped' } }
    if (game.stock.food > 0) {
      log.push('Une souris s’échappe avec une portion de nourriture.')
      next = { ...next, stock: { ...game.stock, food: game.stock.food - 1 } }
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

  // Scenes are drawn without repeats until all eighteen have been told.
  // They are cheerful, so they only feature a friend in good shape: not
  // sick, not at 0 morale and not one ration away from death.
  anecdote(game, dice, log) {
    const targets = game.characters.filter(
      (character) =>
        isPresent(game, character) &&
        character.status === 'healthy' &&
        character.morale > 0 &&
        character.food > 1 &&
        character.water > 1,
    )
    if (!targets.length) return dailyEvents.calm(game, dice, log)

    const target = dice.pick(targets)
    const used =
      game.usedAnecdotes.length >= ANECDOTES.length ? [] : game.usedAnecdotes
    const remaining = ANECDOTES.map((_, index) => index).filter(
      (index) => !used.includes(index),
    )
    const scene = dice.pick(remaining)
    log.push(ANECDOTES[scene](target.name))
    return { ...game, usedAnecdotes: [...used, scene] }
  },

  calm(game, dice, log) {
    log.push('La journée est calme.')
    return game
  },
}

// A friend who never came back from an expedition has not necessarily died.
export function lostHeadline(game) {
  return game.characters.some(({ status }) => status === 'missing')
    ? 'Plus personne ne reste à l’appartement'
    : 'Toute l’équipe a péri'
}

// Step 4. Count the survivors and check whether the game is over.
function closeDay(game, log) {
  // If the confinement ends during a mission, reveal its outcome now.
  if (game.expedition && game.day >= game.lastDay) {
    game = settleExpedition(game, log, true)
  }

  const survivors = game.characters.filter(isAlive).length
  let outcome = null

  if (survivors === 0) {
    outcome = 'lost'
    log.unshift(lostHeadline(game) + '. La partie est terminée.')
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

  const eventStart = log.length
  const { state: drawn, event } = resolveEvent(
    { ...state, today: null },
    dice,
    log,
  )
  const eventLines = log.length - eventStart
  const afterEvent = { ...drawn, today: { event, ...drawn.today } }
  const closed = closeDay(afterEvent, log)

  // On a day with a death or the end of the game, the summary comes first
  // and the anecdote is kept for a later day.
  const someoneDied =
    closed.characters.filter(isAlive).length <
    game.characters.filter(isAlive).length
  if (event === 'anecdote' && (someoneDied || closed.outcome)) {
    // closeDay puts the end message first, which shifts the event lines.
    // Lines written after the event, such as an expedition that ends with
    // the confinement, are kept.
    const start = eventStart + (closed.outcome ? 1 : 0)
    return {
      ...closed,
      log: closed.log.filter(
        (_, index) => index < start || index >= start + eventLines,
      ),
      usedAnecdotes: game.usedAnecdotes,
    }
  }

  return closed
}

// Everyone at home has died while a friend is away. There is nothing left
// to do but wait for the traveler.
export function isWaitingForReturn(game) {
  return (
    !game.outcome &&
    Boolean(game.expedition) &&
    !game.characters.some((character) => isPresent(game, character))
  )
}

// Plays the empty days in one go. Their notable lines are kept, dated, before
// the log of the day the wait ends.
function waitForReturn(game, rollsByDay) {
  if (!isWaitingForReturn(game)) return game

  let state = game
  const earlier = []
  for (const rolls of rollsByDay) {
    state = nextDay(state, rolls)
    if (!isWaitingForReturn(state)) {
      return { ...state, log: [...earlier, ...state.log] }
    }
    earlier.push(
      ...state.log
        .filter((line) => line !== NO_INCIDENT)
        .map((line) => 'Jour ' + state.day + ' · ' + line),
    )
  }
  return { ...state, log: earlier.length ? earlier : [NO_INCIDENT] }
}

// Expeditions: an opportunity on day 4, then every six days.
export function isExpeditionDay(day) {
  return (
    day >= EXPEDITION.firstDay &&
    (day - EXPEDITION.firstDay) % EXPEDITION.interval === 0
  )
}

export function nextExpeditionDay(day) {
  if (day <= EXPEDITION.firstDay) return EXPEDITION.firstDay
  const cycles = Math.ceil((day - EXPEDITION.firstDay) / EXPEDITION.interval)
  return EXPEDITION.firstDay + cycles * EXPEDITION.interval
}

// Why the group cannot send anyone today, or null.
export function expeditionUnavailable(game) {
  if (game.outcome) return 'La partie est terminée.'
  if (game.expedition) return 'Une expédition est déjà en cours.'
  if (!isExpeditionDay(game.day)) {
    return 'Prochaine occasion au jour ' + nextExpeditionDay(game.day) + '.'
  }
  const someoneCanLeave = game.characters.some(
    (character) => !travelerBlocker(game, character),
  )
  if (!someoneCanLeave) return 'Personne ne peut partir aujourd’hui.'
  return null
}

// The traveler takes only what the stock can spare. An empty stock never
// blocks a departure, otherwise the group could never find water again.
export function expeditionCost(stock) {
  return Object.fromEntries(
    Object.entries(EXPEDITION.cost).map(([resource, amount]) => [
      resource,
      Math.min(amount, stock[resource]),
    ]),
  )
}

// Why this friend cannot leave, or null.
export function travelerBlocker(game, character) {
  if (!isPresent(game, character)) return 'Absent'
  if (character.status === 'sick') return 'Malade'
  if (character.exposed) return 'Contact avec une souris'
  if (
    character.food < EXPEDITION.minNeed ||
    character.water < EXPEDITION.minNeed
  ) {
    return 'Il faut ' + EXPEDITION.minNeed + '/5 en eau et en nourriture'
  }
  if (character.morale < EXPEDITION.minMorale) return 'Moral à zéro'
  const othersHome = game.characters.some(
    (other) => other.id !== character.id && isPresent(game, other),
  )
  if (!othersHome) return 'Personne ne resterait à l’appartement'
  return null
}

export function canStartExpedition(game, character) {
  return (
    Boolean(character) &&
    !expeditionUnavailable(game) &&
    !travelerBlocker(game, character)
  )
}

const seekLabels = {
  food: 'de la nourriture',
  water: 'de l’eau',
  medicine: 'des soins',
}

// The outcome and the loot are drawn at departure and kept secret.
function startExpedition(game, characterId, seek, rolls) {
  const traveler = game.characters.find(({ id }) => id === characterId)
  const loot = EXPEDITION.loot[seek]
  if (!loot || !canStartExpedition(game, traveler)) return game

  const dice = createDice(rolls)
  const outcome = dice.draw(DIFFICULTIES[game.difficulty].expedition)
  const amount = dice.between(loot.min, loot.max)
  const returnDay = game.day + EXPEDITION.duration
  const cost = expeditionCost(game.stock)
  const stock = { ...game.stock }
  for (const [resource, amount] of Object.entries(cost)) {
    stock[resource] -= amount
  }
  const withoutFlask = cost.water < EXPEDITION.cost.water

  return {
    ...game,
    stock,
    expedition: {
      characterId,
      seek,
      departDay: game.day,
      returnDay,
      outcome,
      amount,
    },
    log: [
      ...game.log,
      traveler.name +
        (withoutFlask ? ' part sans gourde chercher ' : ' part chercher ') +
        seekLabels[seek] +
        '. Retour prévu au jour ' +
        returnDay +
        '.',
    ],
  }
}

// Morale: one action per day for the whole group, checkers or a cuddle.
export function nextCheckersDay(game) {
  return game.lastCheckersDay === null
    ? game.day
    : Math.max(game.day, game.lastCheckersDay + CHECKERS_COOLDOWN)
}

function canComfort(game, character) {
  return (
    Boolean(character) &&
    !game.outcome &&
    isPresent(game, character) &&
    character.morale < MAX_MORALE &&
    game.moraleActionDay !== game.day
  )
}

export function canPlayCheckers(game, character) {
  return canComfort(game, character) && nextCheckersDay(game) === game.day
}

export function canCuddleNala(game, character) {
  return canComfort(game, character) && Boolean(game.nala?.alive)
}

function comfort(game, characterId, kind) {
  const character = game.characters.find(({ id }) => id === characterId)
  const allowed =
    kind === 'checkers'
      ? canPlayCheckers(game, character)
      : canCuddleNala(game, character)
  if (!allowed) return game

  const message =
    kind === 'checkers'
      ? character.name + ' gagne une partie de dames et reprend le moral.'
      : character.name + ' fait un câlin à Nala et reprend le moral.'

  return {
    ...game,
    characters: updateCharacter(game.characters, {
      ...character,
      morale: character.morale + 1,
    }),
    moraleActionDay: game.day,
    lastCheckersDay: kind === 'checkers' ? game.day : game.lastCheckersDay,
    log: [...game.log, message],
  }
}

export function nalaIsResting(game) {
  return (
    Boolean(game.nala?.alive) && game.nala.captures >= NALA.capturesBeforeRest
  )
}

// One portion fills Nala's gauge by 1 and starts her hunting again.
export function canFeedNala(game) {
  return (
    Boolean(game.nala?.alive) &&
    !game.outcome &&
    game.stock.food > 0 &&
    (game.nala.food < NALA.food || nalaIsResting(game))
  )
}

function feedNala(game) {
  if (!canFeedNala(game)) return game

  const resting = nalaIsResting(game)
  return {
    ...game,
    stock: { ...game.stock, food: game.stock.food - 1 },
    nala: {
      ...game.nala,
      food: Math.min(NALA.food, game.nala.food + 1),
      captures: 0,
    },
    log: [
      ...game.log,
      resting
        ? 'Nala mange une portion et repart à la chasse.'
        : 'Nala mange une portion.',
    ],
  }
}

export function gameReducer(game, action) {
  switch (action.type) {
    case 'use-provision':
      return spendProvision(game, action.characterId, action.resource)
    case 'play-checkers':
      return comfort(game, action.characterId, 'checkers')
    case 'cuddle-nala':
      return comfort(game, action.characterId, 'cuddle')
    case 'feed-nala':
      return feedNala(game)
    case 'start-expedition':
      return startExpedition(
        game,
        action.characterId,
        action.seek,
        action.rolls,
      )
    case 'next-day':
      return nextDay(game, action.rolls)
    case 'wait-for-return':
      return waitForReturn(game, action.rollsByDay)
    default:
      return game
  }
}
