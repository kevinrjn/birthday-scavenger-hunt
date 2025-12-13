import { createClient } from '@supabase/supabase-js'

// Check if Supabase is properly configured
const hasSupabaseConfig = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

let supabase = null

if (hasSupabaseConfig) {
  try {
    supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    )
    console.log('Supabase initialized successfully')
  } catch (error) {
    console.warn('Supabase initialization failed:', error.message)
  }
} else {
  console.warn('Supabase not configured - running in local demo mode')
}

const GAME_ID = import.meta.env.VITE_GAME_ID || 'erika-birthday-hunt'

// Default game state structure
const getDefaultGameState = () => ({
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

// Subscribe to game state changes
export const subscribeToGame = (callback) => {
  if (!supabase) {
    setTimeout(() => callback(null), 0)
    return () => {}
  }

  // Initial fetch
  const fetchInitial = async () => {
    const { data, error } = await supabase
      .from('game_state')
      .select('state')
      .eq('id', GAME_ID)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching game state:', error)
      callback(null)
      return
    }
    
    callback(data?.state || null)
  }

  fetchInitial()

  // Subscribe to changes
  const channel = supabase
    .channel('game-changes')
    .on(
      'postgres_changes',
      { 
        event: '*', 
        schema: 'public', 
        table: 'game_state',
        filter: `id=eq.${GAME_ID}`
      },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          callback(null)
        } else {
          callback(payload.new?.state || null)
        }
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

// Subscribe to players only (for efficiency in lobby)
export const subscribeToPlayers = (callback) => {
  if (!supabase) {
    setTimeout(() => callback(null), 0)
    return () => {}
  }

  // Initial fetch
  const fetchInitial = async () => {
    const { data, error } = await supabase
      .from('game_state')
      .select('state')
      .eq('id', GAME_ID)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching players:', error)
      callback(null)
      return
    }
    
    callback(data?.state?.players || null)
  }

  fetchInitial()

  // Subscribe to changes
  const channel = supabase
    .channel('players-changes')
    .on(
      'postgres_changes',
      { 
        event: '*', 
        schema: 'public', 
        table: 'game_state',
        filter: `id=eq.${GAME_ID}`
      },
      (payload) => {
        callback(payload.new?.state?.players || null)
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

// Helper to get current game state
const getGameState = async () => {
  if (!supabase) return null
  
  const { data, error } = await supabase
    .from('game_state')
    .select('state')
    .eq('id', GAME_ID)
    .single()
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching game state:', error)
    return null
  }
  
  return data?.state || null
}

// Helper to update game state (upsert)
const updateGameState = async (state) => {
  if (!supabase) return
  
  const { error } = await supabase
    .from('game_state')
    .upsert({ 
      id: GAME_ID, 
      state,
      updated_at: new Date().toISOString()
    })
  
  if (error) {
    console.error('Error updating game state:', error)
    throw error
  }
}

// Join the game
export const joinGame = async (playerName, playerId) => {
  if (!supabase) {
    console.warn('Supabase not configured - demo mode')
    return playerId
  }

  const currentState = await getGameState() || getDefaultGameState()
  
  currentState.players[playerId] = {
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
  }

  await updateGameState(currentState)
  return playerId
}

// Update a player
export const updatePlayer = async (playerId, data) => {
  if (!supabase) return

  const currentState = await getGameState()
  if (!currentState?.players?.[playerId]) return

  currentState.players[playerId] = {
    ...currentState.players[playerId],
    ...data
  }

  await updateGameState(currentState)
}

// Set teams
export const setTeams = async (teams) => {
  if (!supabase) return

  const currentState = await getGameState() || getDefaultGameState()
  currentState.teams = teams

  // Update each player with their team
  for (const [element, team] of Object.entries(teams)) {
    for (const playerId of team.members) {
      if (currentState.players[playerId]) {
        currentState.players[playerId].team = element
      }
    }
  }

  await updateGameState(currentState)
}

// Update a team
export const updateTeam = async (element, data) => {
  if (!supabase) return

  const currentState = await getGameState()
  if (!currentState?.teams?.[element]) return

  currentState.teams[element] = {
    ...currentState.teams[element],
    ...data
  }

  await updateGameState(currentState)
}

// Set game phase
export const setGamePhase = async (phase) => {
  if (!supabase) return

  const currentState = await getGameState() || getDefaultGameState()
  currentState.phase = phase

  await updateGameState(currentState)
}

// Get game state (exported for external use)
export { getGameState }

// Reset the game
export const resetGame = async () => {
  if (!supabase) return
  await updateGameState(getDefaultGameState())
}

export { supabase }
export const isSupabaseConfigured = hasSupabaseConfig && supabase !== null

