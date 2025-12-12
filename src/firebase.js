import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, set, update, get } from 'firebase/database'

// Check if Firebase is properly configured
const hasFirebaseConfig = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_DATABASE_URL
)

// Firebase configuration
const firebaseConfig = hasFirebaseConfig ? {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
} : null

let app = null
let database = null

if (firebaseConfig) {
  try {
    app = initializeApp(firebaseConfig)
    database = getDatabase(app)
    console.log('Firebase initialized successfully')
  } catch (error) {
    console.warn('Firebase initialization failed:', error.message)
  }
} else {
  console.warn('Firebase not configured - running in local demo mode')
}

// Database references (will be null if Firebase not configured)
export const gameRef = database ? ref(database, 'game') : null
export const playersRef = database ? ref(database, 'game/players') : null
export const teamsRef = database ? ref(database, 'game/teams') : null
export const phaseRef = database ? ref(database, 'game/phase') : null

// Helper functions with fallbacks for demo mode
export const subscribeToGame = (callback) => {
  if (!database || !gameRef) {
    // Demo mode - return null state
    setTimeout(() => callback(null), 0)
    return () => {}
  }
  
  try {
    const unsubscribe = onValue(gameRef, (snapshot) => {
      callback(snapshot.val())
    }, (error) => {
      console.error('Firebase subscription error:', error)
      callback(null)
    })
    return unsubscribe
  } catch (error) {
    console.error('Failed to subscribe to game:', error)
    callback(null)
    return () => {}
  }
}

export const subscribeToPlayers = (callback) => {
  if (!database || !playersRef) {
    setTimeout(() => callback(null), 0)
    return () => {}
  }
  try {
    return onValue(playersRef, (snapshot) => {
      callback(snapshot.val())
    }, (error) => {
      console.error('Firebase subscription error:', error)
      callback(null)
    })
  } catch (error) {
    callback(null)
    return () => {}
  }
}

export const joinGame = async (playerName, playerId) => {
  if (!database) {
    console.warn('Firebase not configured - demo mode')
    return playerId
  }
  const playerRef = ref(database, `game/players/${playerId}`)
  await set(playerRef, {
    name: playerName,
    id: playerId,
    joinedAt: Date.now(),
    phase: 'lobby',
    team: null,
    phase1Complete: false,
    phase2Complete: false,
    phase3Complete: false,
    starRevealed: false,
    foundTreasure: false
  })
  return playerId
}

export const updatePlayer = async (playerId, data) => {
  if (!database) return
  const playerRef = ref(database, `game/players/${playerId}`)
  await update(playerRef, data)
}

export const setTeams = async (teams) => {
  if (!database || !teamsRef) return
  await set(teamsRef, teams)
  for (const [element, team] of Object.entries(teams)) {
    for (const playerId of team.members) {
      await updatePlayer(playerId, { team: element })
    }
  }
}

export const updateTeam = async (element, data) => {
  if (!database) return
  const teamRef = ref(database, `game/teams/${element}`)
  await update(teamRef, data)
}

export const setGamePhase = async (phase) => {
  if (!database || !phaseRef) return
  await set(phaseRef, phase)
}

export const getGameState = async () => {
  if (!database || !gameRef) return null
  const snapshot = await get(gameRef)
  return snapshot.val()
}

export const resetGame = async () => {
  if (!database || !gameRef) return
  await set(gameRef, {
    phase: 'waiting',
    players: {},
    teams: {
      fire: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      air: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      water: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      earth: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null }
    },
    phase3: {
      allStarsRevealed: false,
      allFoundTreasure: false
    }
  })
}

export { database }
export const isFirebaseConfigured = hasFirebaseConfig && database !== null
