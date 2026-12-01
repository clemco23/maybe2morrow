// Endings by number of survivors, after the five summaries of the balance
// document. Drafts to replace with the texts of "Histoire Jeu" when ready.

function joinNames(names) {
  if (names.length <= 1) return names.join('')
  return names.slice(0, -1).join(', ') + ' et ' + names.at(-1)
}

const endings = {
  4: {
    title: 'Les retrouvailles',
    text: ({ survivors }) =>
      'Le confinement est levé et toute l’équipe franchit enfin la porte. ' +
      joinNames(survivors) +
      ' improvisent une fête sur le trottoir, si joyeuse que tout le quartier finit par s’y joindre. Personne n’a été laissé derrière.',
  },
  3: {
    title: 'La ville reprend vie',
    text: ({ survivors, lost }) =>
      'Les rues se remplissent de nouveau. ' +
      joinNames(survivors) +
      ' marchent ensemble vers la ville qui se réveille, en gardant une pensée pour ' +
      joinNames(lost) +
      '.',
  },
  2: {
    title: 'Et maintenant ?',
    text: ({ survivors, lost }) =>
      'Sur les marches de l’immeuble, ' +
      joinNames(survivors) +
      ' regardent la rue s’animer et parlent de la suite. ' +
      (lost.length > 1
        ? 'Les noms de ' + joinNames(lost) + ' reviennent'
        : 'Le nom de ' + joinNames(lost) + ' revient') +
      ' souvent dans la conversation.',
  },
  1: {
    title: 'Un dernier témoignage',
    text: ({ survivors, lost }) =>
      survivors[0] +
      ' est la seule personne à quitter l’appartement. Carnet à la main, ' +
      survivors[0] +
      ' raconte ces semaines d’enfermement et ce qu’ont vécu ' +
      joinNames(lost) +
      ', pour que personne ne les oublie.',
  },
  0: {
    title: 'Le silence',
    text: ({ nalaAlive }) =>
      nalaAlive
        ? 'Personne ne franchit la porte de l’appartement. Seule Nala attend encore, assise près de l’entrée.'
        : 'Personne ne franchit la porte de l’appartement. Il reste silencieux, comme figé dans le confinement.',
  },
}

export function getEnding({ survivors, lost, nalaAlive }) {
  const ending = endings[survivors.length]
  return {
    title: ending.title,
    text: ending.text({ survivors, lost, nalaAlive }),
  }
}
