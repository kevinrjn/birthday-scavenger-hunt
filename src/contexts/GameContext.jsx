import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { 
  subscribeToGame, 
  joinGame as supabaseJoinGame, 
  updatePlayer as supabaseUpdatePlayer, 
  setTeams as supabaseSetTeams, 
  updateTeam as supabaseUpdateTeam,
  setGamePhase as supabaseSetGamePhase,
  isSupabaseConfigured
} from '../supabase'
import { findPlayerByName, PLAYERS } from '../data/players'

const GameContext = createContext(null)

const isDev = import.meta.env.VITE_GAME_ID?.includes('-dev') ?? false

export const useGame = () => {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}

export const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState(null)
  const [localGameState, setLocalGameState] = useState({
    phase: 'waiting',
    players: {},
    teams: {
      fire: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      air: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      water: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      earth: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null }
    }
  })
  const [currentPlayer, setCurrentPlayer] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Use local state if Firebase isn't configured
  const effectiveGameState = isSupabaseConfigured ? gameState : localGameState

  // Load player and game state from session storage
  useEffect(() => {
    const savedPlayer = sessionStorage.getItem('currentPlayer')
    const savedGameState = sessionStorage.getItem('localGameState')
    
    let loadedState = null
    if (savedGameState) {
      try {
        loadedState = JSON.parse(savedGameState)
      } catch (e) {
        console.error('Failed to parse saved game state:', e)
      }
    }
    
    if (savedPlayer) {
      const player = JSON.parse(savedPlayer)
      setCurrentPlayer(player)
      
      // Merge loaded state with player data in a single setState call
      if (!isSupabaseConfigured) {
        setLocalGameState(prev => {
          // Start with loaded state if available, otherwise use prev (initial state)
          const baseState = loadedState || prev
          
          // Only add player if not already present
          if (!baseState.players?.[player.id]) {
            return {
              ...baseState,
              players: {
                ...baseState.players,
                [player.id]: {
                  name: player.name,
                  id: player.id,
                  joinedAt: Date.now(),
                  phase: 'lobby',
                  team: null,
                  phase1Complete: false,
                  phase2Complete: false,
                  phase3Complete: false,
                  starRevealed: false,
                  foundTreasure: false
                }
              }
            }
          }
          return baseState
        })
      } else if (loadedState) {
        setLocalGameState(loadedState)
      }
    } else if (loadedState) {
      setLocalGameState(loadedState)
    }
    
    setIsLoading(false)
  }, [])

  // Subscribe to game state (Firebase) or use local state
  useEffect(() => {
    if (isSupabaseConfigured) {
      try {
        const unsubscribe = subscribeToGame((data) => {
          setGameState(data)
        })
        return () => {
          if (unsubscribe) unsubscribe()
        }
      } catch (err) {
        console.error('Failed to subscribe to game:', err)
        setGameState(null)
      }
    } else {
      console.log('Running in local mode (no Supabase)')
    }
  }, [])

  // Persist local game state to sessionStorage (only after initial load completes)
  useEffect(() => {
    // Skip during initial load - isLoading is true until loading useEffect completes
    // This prevents overwriting sessionStorage with initial empty state
    if (!isSupabaseConfigured && localGameState && !isLoading) {
      sessionStorage.setItem('localGameState', JSON.stringify(localGameState))
    }
  }, [localGameState, isLoading])

  // Save player to session storage
  const savePlayer = useCallback((player) => {
    sessionStorage.setItem('currentPlayer', JSON.stringify(player))
    setCurrentPlayer(player)
  }, [])

  // Login with voice
  const loginWithName = useCallback(async (spokenName) => {
    try {
      const player = findPlayerByName(spokenName)
      if (!player) {
        throw new Error(`Joueur "${spokenName}" non reconnu`)
      }

      // Check if player already joined
      if (effectiveGameState?.players?.[player.id]) {
        throw new Error(`${player.name} a déjà rejoint la partie`)
      }

      if (isSupabaseConfigured) {
        await supabaseJoinGame(player.name, player.id)
      } else {
        // Local mode: update local state
        setLocalGameState(prev => ({
          ...prev,
          players: {
            ...prev.players,
            [player.id]: {
              name: player.name,
              id: player.id,
              joinedAt: Date.now(),
              phase: 'lobby',
              team: null,
              phase1Complete: false,
              phase2Complete: false,
              phase3Complete: false,
              starRevealed: false,
              foundTreasure: false
            }
          }
        }))
      }
      
      savePlayer(player)
      return player
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [effectiveGameState, savePlayer])

  // Get current player's team
  const getCurrentTeam = useCallback(() => {
    if (!currentPlayer || !effectiveGameState?.teams) return null
    
    for (const [element, team] of Object.entries(effectiveGameState.teams)) {
      if (team.members?.includes(currentPlayer.id)) {
        return { element, ...team }
      }
    }
    return null
  }, [currentPlayer, effectiveGameState])

  // Get teammate
  const getTeammate = useCallback(() => {
    const team = getCurrentTeam()
    if (!team) return null
    
    const teammateId = team.members?.find(id => id !== currentPlayer?.id)
    if (!teammateId) return null
    
    return PLAYERS[teammateId] || null
  }, [currentPlayer, getCurrentTeam])

  // Draw teams randomly
  const drawTeams = useCallback(async () => {
    if (!effectiveGameState?.players) return

    const playerIds = Object.keys(effectiveGameState.players)
    if (playerIds.length !== 8) return

    // Shuffle players
    const shuffled = [...playerIds].sort(() => Math.random() - 0.5)
    
    const teams = {
      fire: { 
        members: [shuffled[0], shuffled[1]], 
        phase1Complete: false, 
        phase2Complete: false,
        input1Word: null,
        input2Word: null
      },
      air: { 
        members: [shuffled[2], shuffled[3]], 
        phase1Complete: false, 
        phase2Complete: false,
        input1Word: null,
        input2Word: null
      },
      water: { 
        members: [shuffled[4], shuffled[5]], 
        phase1Complete: false, 
        phase2Complete: false,
        input1Word: null,
        input2Word: null
      },
      earth: { 
        members: [shuffled[6], shuffled[7]], 
        phase1Complete: false, 
        phase2Complete: false,
        input1Word: null,
        input2Word: null
      }
    }

    if (isSupabaseConfigured) {
      await supabaseSetTeams(teams)
      await supabaseSetGamePhase('ceremony')
    } else {
      // Local mode
      setLocalGameState(prev => {
        const newPlayers = { ...prev.players }
        // Update each player with their team
        for (const [element, team] of Object.entries(teams)) {
          for (const playerId of team.members) {
            if (newPlayers[playerId]) {
              newPlayers[playerId] = { ...newPlayers[playerId], team: element }
            }
          }
        }
        return {
          ...prev,
          teams,
          players: newPlayers,
          phase: 'ceremony'
        }
      })
    }
    
    return teams
  }, [effectiveGameState])

  // Update player (local or Firebase)
  const updatePlayer = useCallback(async (playerId, data) => {
    if (isSupabaseConfigured) {
      await supabaseUpdatePlayer(playerId, data)
    } else {
      setLocalGameState(prev => ({
        ...prev,
        players: {
          ...prev.players,
          [playerId]: { ...prev.players[playerId], ...data }
        }
      }))
    }
  }, [])

  // Update team (local or Firebase)
  const updateTeam = useCallback(async (element, data) => {
    if (isSupabaseConfigured) {
      await supabaseUpdateTeam(element, data)
    } else {
      setLocalGameState(prev => ({
        ...prev,
        teams: {
          ...prev.teams,
          [element]: { ...prev.teams[element], ...data }
        }
      }))
    }
  }, [])

  // Complete Phase 1
  const completePhase1 = useCallback(async (element) => {
    await updateTeam(element, { phase1Complete: true })
    await updatePlayer(currentPlayer.id, { phase: 'phase2', phase1Complete: true })
  }, [currentPlayer, updateTeam, updatePlayer])

  // Submit Phase 2 input
  const submitPhase2Input = useCallback(async (element, inputNumber, word) => {
    const field = inputNumber === 1 ? 'input1Word' : 'input2Word'
    const data = { [field]: word.toUpperCase() }
    
    // Track timestamp when input 1 is validated (to determine who validated first)
    if (inputNumber === 1) {
      data.input1ValidatedAt = Date.now()
    }
    
    await updateTeam(element, data)
  }, [updateTeam])

  // Complete Phase 2
  const completePhase2 = useCallback(async (element) => {
    await updateTeam(element, { phase2Complete: true })
    await updatePlayer(currentPlayer.id, { phase: 'phase3', phase2Complete: true })
  }, [currentPlayer, updateTeam, updatePlayer])

  // Reveal star (Phase 3)
  const revealStar = useCallback(async () => {
    await updatePlayer(currentPlayer.id, { starRevealed: true })
  }, [currentPlayer, updatePlayer])

  // Confirm letter found (Phase 3)
  const confirmLetterFound = useCallback(async () => {
    await updatePlayer(currentPlayer.id, { letterFound: true })
  }, [currentPlayer, updatePlayer])

  // Check if all players found their letters
  const allLettersFound = useCallback(() => {
    if (!effectiveGameState?.players) return false
    const players = Object.values(effectiveGameState.players)
    return players.length === 8 && players.every(p => p.letterFound)
  }, [effectiveGameState])

  // Confirm word validated (Phase 3)
  const confirmWordValidated = useCallback(async () => {
    await updatePlayer(currentPlayer.id, { wordValidated: true })
  }, [currentPlayer, updatePlayer])

  // Check if all players validated the word
  const allWordsValidated = useCallback(() => {
    if (!effectiveGameState?.players) return false
    const players = Object.values(effectiveGameState.players)
    return players.length === 8 && players.every(p => p.wordValidated)
  }, [effectiveGameState])

  // Found treasure (Phase 3)
  const foundTreasure = useCallback(async () => {
    await updatePlayer(currentPlayer.id, { foundTreasure: true })
  }, [currentPlayer, updatePlayer])

  // Get connected players count
  const getConnectedPlayersCount = useCallback(() => {
    return effectiveGameState?.players ? Object.keys(effectiveGameState.players).length : 0
  }, [effectiveGameState])

  // Check if all players found treasure
  const allFoundTreasure = useCallback(() => {
    if (!effectiveGameState?.players) return false
    const players = Object.values(effectiveGameState.players)
    return players.length === 8 && players.every(p => p.foundTreasure)
  }, [effectiveGameState])

  // Dev: Reveal all other players' stars (for testing Phase 3)
  const devRevealAllStars = useCallback(async () => {
    if (!isDev) return
    
    // Use all known player IDs from PLAYERS constant
    const allPlayerIds = Object.keys(PLAYERS)
    
    if (isSupabaseConfigured) {
      // Supabase: update each player individually
      for (const playerId of allPlayerIds) {
        if (playerId !== currentPlayer?.id) {
          await supabaseUpdatePlayer(playerId, { starRevealed: true })
        }
      }
    } else {
      // Local mode: batch update all players at once, creating any missing ones
      setLocalGameState(prev => {
        const updatedPlayers = { ...prev.players }
        for (const playerId of allPlayerIds) {
          if (playerId !== currentPlayer?.id) {
            if (updatedPlayers[playerId]) {
              // Player exists, just update starRevealed
              updatedPlayers[playerId] = { ...updatedPlayers[playerId], starRevealed: true }
            } else {
              // Player doesn't exist, create them with starRevealed
              updatedPlayers[playerId] = {
                name: PLAYERS[playerId].name,
                id: playerId,
                joinedAt: Date.now(),
                phase: 'phase3',
                team: null,
                phase1Complete: true,
                phase2Complete: true,
                phase3Complete: false,
                starRevealed: true,
                letterFound: false,
                foundTreasure: false
              }
            }
          }
        }
        return { ...prev, players: updatedPlayers }
      })
    }
  }, [currentPlayer])

  // Dev: Mark all other players' letters as found (for testing Phase 3)
  const devAllLettersFound = useCallback(async () => {
    if (!isDev) return
    
    const allPlayerIds = Object.keys(PLAYERS)
    
    if (isSupabaseConfigured) {
      for (const playerId of allPlayerIds) {
        if (playerId !== currentPlayer?.id) {
          await supabaseUpdatePlayer(playerId, { letterFound: true })
        }
      }
    } else {
      setLocalGameState(prev => {
        const updatedPlayers = { ...prev.players }
        for (const playerId of allPlayerIds) {
          if (playerId !== currentPlayer?.id) {
            if (updatedPlayers[playerId]) {
              updatedPlayers[playerId] = { ...updatedPlayers[playerId], letterFound: true }
            } else {
              updatedPlayers[playerId] = {
                name: PLAYERS[playerId].name,
                id: playerId,
                joinedAt: Date.now(),
                phase: 'phase3',
                team: null,
                phase1Complete: true,
                phase2Complete: true,
                phase3Complete: false,
                starRevealed: true,
                letterFound: true,
                wordValidated: false,
                foundTreasure: false
              }
            }
          }
        }
        return { ...prev, players: updatedPlayers }
      })
    }
  }, [currentPlayer])

  // Dev: Mark all other players' words as validated (for testing Phase 3)
  const devAllWordsValidated = useCallback(async () => {
    if (!isDev) return
    
    const allPlayerIds = Object.keys(PLAYERS)
    
    if (isSupabaseConfigured) {
      for (const playerId of allPlayerIds) {
        if (playerId !== currentPlayer?.id) {
          await supabaseUpdatePlayer(playerId, { wordValidated: true })
        }
      }
    } else {
      setLocalGameState(prev => {
        const updatedPlayers = { ...prev.players }
        for (const playerId of allPlayerIds) {
          if (playerId !== currentPlayer?.id) {
            if (updatedPlayers[playerId]) {
              updatedPlayers[playerId] = { ...updatedPlayers[playerId], wordValidated: true }
            } else {
              updatedPlayers[playerId] = {
                name: PLAYERS[playerId].name,
                id: playerId,
                joinedAt: Date.now(),
                phase: 'phase3',
                team: null,
                phase1Complete: true,
                phase2Complete: true,
                phase3Complete: false,
                starRevealed: true,
                letterFound: true,
                wordValidated: true,
                foundTreasure: false
              }
            }
          }
        }
        return { ...prev, players: updatedPlayers }
      })
    }
  }, [currentPlayer])
  
  // Dev: Add player to local state (for testing)
  const addPlayerToLobby = useCallback(async (playerId) => {
    const player = PLAYERS[playerId]
    if (!player) return
    
    if (isSupabaseConfigured) {
      await supabaseJoinGame(player.name, player.id)
    } else {
      setLocalGameState(prev => ({
        ...prev,
        players: {
          ...prev.players,
          [player.id]: {
            name: player.name,
            id: player.id,
            joinedAt: Date.now(),
            phase: 'lobby',
            team: null,
            phase1Complete: false,
            phase2Complete: false,
            phase3Complete: false,
            starRevealed: false,
            letterFound: false,
            wordValidated: false,
            foundTreasure: false
          }
        }
      }))
    }
  }, [])

  // Normalize text for comparison
  const normalizeText = useCallback((text) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
  }, [])

  // Dev: Set team manually for current player (assigns all other players to fill teams)
  const setDevTeam = useCallback(async (element) => {
    if (!isDev || !currentPlayer) return
    
    // Get all player IDs except current player
    const allPlayerIds = Object.keys(PLAYERS)
    const otherPlayerIds = allPlayerIds.filter(id => id !== currentPlayer.id)
    
    // Shuffle other players
    const shuffledOthers = [...otherPlayerIds].sort(() => Math.random() - 0.5)
    
    // Elements in order, with chosen element first
    const elements = ['fire', 'air', 'water', 'earth']
    const otherElements = elements.filter(e => e !== element)
    
    // Build teams: current player + 1 random other on chosen team, 2 others on each remaining team
    const teams = {
      fire: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      air: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      water: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
      earth: { members: [], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null }
    }
    
    // Assign current player + 1 teammate to chosen team
    teams[element].members = [currentPlayer.id, shuffledOthers[0]]
    
    // Assign remaining 6 players to other 3 teams (2 each)
    let playerIndex = 1
    for (const el of otherElements) {
      teams[el].members = [shuffledOthers[playerIndex], shuffledOthers[playerIndex + 1]]
      playerIndex += 2
    }
    
    if (isSupabaseConfigured) {
      await supabaseSetTeams(teams)
      await supabaseSetGamePhase('ceremony')
    } else {
      // Build updated players object with team assignments
      const updatedPlayers = {}
      for (const [el, team] of Object.entries(teams)) {
        for (const playerId of team.members) {
          updatedPlayers[playerId] = {
            name: PLAYERS[playerId].name,
            id: playerId,
            joinedAt: Date.now(),
            phase: 'phase1',
            team: el,
            phase1Complete: false,
            phase2Complete: false,
            phase3Complete: false,
            starRevealed: false,
            letterFound: false,
            wordValidated: false,
            foundTreasure: false
          }
        }
      }
      
      const newState = {
        teams,
        players: updatedPlayers,
        phase: 'phase1'
      }
      
      // Save to sessionStorage immediately (before navigation can interrupt)
      sessionStorage.setItem('localGameState', JSON.stringify(newState))
      
      setLocalGameState(newState)
    }
    
    return element
  }, [currentPlayer])

  const value = {
    gameState: effectiveGameState,
    currentPlayer,
    isLoading,
    error,
    setError,
    loginWithName,
    getCurrentTeam,
    getTeammate,
    drawTeams,
    completePhase1,
    submitPhase2Input,
    completePhase2,
    revealStar,
    confirmLetterFound,
    allLettersFound,
    confirmWordValidated,
    allWordsValidated,
    foundTreasure,
    getConnectedPlayersCount,
    allFoundTreasure,
    normalizeText,
    updatePlayer,
    addPlayerToLobby,
    isSupabaseConfigured,
    setDevTeam,
    devRevealAllStars,
    devAllLettersFound,
    devAllWordsValidated,
    isDev
  }

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  )
}

