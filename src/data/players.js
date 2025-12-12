// Player data with avatar descriptions
export const PLAYERS = {
  erika: {
    id: 'erika',
    name: 'Erika',
    avatarDescription: 'Fairly dark-skinned woman, shoulder-length hair, glasses',
    avatarColors: {
      skin: '#8B6F5C',
      hair: '#2D1B12',
      glasses: '#4A4A4A',
      shirt: '#C9A87C'
    }
  },
  kevin: {
    id: 'kevin',
    name: 'Kevin',
    avatarDescription: 'Light-skinned Black man, short hair, long face',
    avatarColors: {
      skin: '#B58B6F',
      hair: '#1A1A1A',
      shirt: '#5B7B8C'
    }
  },
  coralya: {
    id: 'coralya',
    name: 'Coralya',
    avatarDescription: 'Dark-skinned woman, long hair',
    avatarColors: {
      skin: '#6B4F3A',
      hair: '#1A1A1A',
      shirt: '#8B5A6B'
    }
  },
  maeva: {
    id: 'maeva',
    name: 'Maeva',
    avatarDescription: 'Light-skinned Black woman, shoulder-length hair',
    avatarColors: {
      skin: '#A67C5B',
      hair: '#2D1B12',
      shirt: '#6B8B5A'
    }
  },
  pierre: {
    id: 'pierre',
    name: 'Pierre',
    avatarDescription: 'White man with a receding hairline',
    avatarColors: {
      skin: '#E8D4C4',
      hair: '#4A3F35',
      shirt: '#5A6B7B'
    }
  },
  safida: {
    id: 'safida',
    name: 'Safida',
    avatarDescription: 'Black woman, ponytail',
    avatarColors: {
      skin: '#7A5C4A',
      hair: '#1A1A1A',
      shirt: '#7B5B8B'
    }
  },
  solotiana: {
    id: 'solotiana',
    name: 'Solotiana',
    avatarDescription: 'Light-skinned Black woman, glasses, long soft hair',
    avatarColors: {
      skin: '#B08968',
      hair: '#2D1B12',
      glasses: '#5A4A3A',
      shirt: '#8B7B5A'
    }
  },
  mino: {
    id: 'mino',
    name: 'Mino',
    avatarDescription: 'Light-skinned woman, long soft hair, no glasses',
    avatarColors: {
      skin: '#C4A882',
      hair: '#3D2B1A',
      shirt: '#5B8B7B'
    }
  }
}

// Normalize name for matching
export const normalizePlayerName = (name) => {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

// Find player by spoken name
export const findPlayerByName = (spokenName) => {
  const normalized = normalizePlayerName(spokenName)
  
  // Try exact match first
  for (const player of Object.values(PLAYERS)) {
    if (normalizePlayerName(player.name) === normalized) {
      return player
    }
  }
  
  // Try partial match
  for (const player of Object.values(PLAYERS)) {
    const playerNormalized = normalizePlayerName(player.name)
    if (playerNormalized.includes(normalized) || normalized.includes(playerNormalized)) {
      return player
    }
  }
  
  return null
}

// Get all player names
export const getPlayerNames = () => {
  return Object.values(PLAYERS).map(p => p.name)
}

