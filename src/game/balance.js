// Validated balance settings, see output/pdf/equilibrage-maybe-tomorrow.pdf.
// Chances are whole percentages so that each table adds up to exactly 100.

export const DEFAULT_DIFFICULTY = 'medium'

// The order of the keys sets the order of the cumulative daily draw.
export const DIFFICULTIES = {
  easy: {
    label: 'Facile',
    events: {
      waterLoss: 18,
      foodLoss: 18,
      illness: 6,
      mouse: 8,
      boredom: 8,
      anecdote: 32,
      calm: 10,
    },
    nalaCatch: 85,
    mouseExposure: 30,
    expedition: { loot: 78, empty: 20, lost: 2 },
  },
  medium: {
    label: 'Moyen',
    events: {
      waterLoss: 24,
      foodLoss: 24,
      illness: 10,
      mouse: 12,
      boredom: 10,
      anecdote: 15,
      calm: 5,
    },
    nalaCatch: 75,
    mouseExposure: 45,
    expedition: { loot: 68, empty: 26, lost: 6 },
  },
  hard: {
    label: 'Compliqué',
    events: {
      waterLoss: 27,
      foodLoss: 27,
      illness: 13,
      mouse: 15,
      boredom: 10,
      anecdote: 6,
      calm: 2,
    },
    nalaCatch: 65,
    mouseExposure: 60,
    expedition: { loot: 58, empty: 32, lost: 10 },
  },
}

export const START = {
  need: 5,
  morale: 2,
  stock: { food: 10, water: 10, medicine: 4 },
}

// A food or water loss removes 1 to 3 points with equal chances.
export const NEED_LOSS = { min: 1, max: 3 }

// An illness kills on its third day, the day it starts counts as day 1.
export const ILLNESS_FATAL_DAY = 3

export const END_DAY = { earliest: 15, latest: 55 }

export const NALA = {
  adoptionCost: 2,
  food: 5,
  capturesBeforeRest: 2,
  // Hunting is tiring: each captured mouse costs Nala this many food points.
  captureCost: 1,
}

// One morale action per day for the group, checkers every four days.
export const CHECKERS_COOLDOWN = 4

export const EXPEDITION = {
  firstDay: 4,
  interval: 6,
  duration: 3,
  cost: { water: 1 },
  // Validated change from the PDF (3/5): any friend with at least 1 point
  // of food and water may leave, which every living friend has.
  minNeed: 1,
  minMorale: 1,
  loot: {
    food: { min: 3, max: 5 },
    water: { min: 3, max: 5 },
    medicine: { min: 2, max: 2 },
  },
}
