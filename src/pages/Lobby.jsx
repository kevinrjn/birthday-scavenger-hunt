import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import Avatar from '../components/Avatar'
import { PLAYERS } from '../data/players'
import { setTeams as supabaseSetTeams, setGamePhase as supabaseSetGamePhase, joinGame as supabaseJoinGame, isSupabaseConfigured } from '../supabase'

const isDev = import.meta.env.VITE_GAME_ID?.includes('-dev') ?? false

const Lobby = () => {
  const navigate = useNavigate()
  const { gameState, currentPlayer, getConnectedPlayersCount, drawTeams, addPlayerToLobby, setDevTeam } = useGame()
  const [isFillingLobby, setIsFillingLobby] = useState(false)
  const hasTriggeredCeremonyRef = useRef(false)
  const gameStateRef = useRef(gameState)

  const connectedCount = getConnectedPlayersCount()
  const allPlayersConnected = connectedCount === 8

  // Dev mode: Fill lobby with remaining players
  const fillLobbyWithBots = async () => {
    if (isFillingLobby) return
    
    setIsFillingLobby(true)
    try {
      const connectedPlayers = gameState?.players ? Object.keys(gameState.players) : []
      const missingPlayers = Object.keys(PLAYERS).filter(id => !connectedPlayers.includes(id))
      
      // Add missing players one by one with a small delay for visual effect
      for (const playerId of missingPlayers) {
        if (isSupabaseConfigured) {
          await supabaseJoinGame(PLAYERS[playerId].name, playerId)
        } else {
          await addPlayerToLobby(playerId)
        }
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      
      // Build teams directly using PLAYERS keys (don't rely on async state)
      const allPlayerIds = Object.keys(PLAYERS)
      const shuffled = [...allPlayerIds].sort(() => Math.random() - 0.5)
      
      const teams = {
        fire: { members: [shuffled[0], shuffled[1]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
        air: { members: [shuffled[2], shuffled[3]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
        water: { members: [shuffled[4], shuffled[5]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
        earth: { members: [shuffled[6], shuffled[7]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null }
      }
      
      // Save teams directly to Supabase or local state
      if (isSupabaseConfigured) {
        await supabaseSetTeams(teams)
        await supabaseSetGamePhase('ceremony')
      } else {
        drawTeams() // fire and forget for local mode
      }
      
      // Small delay to let state sync, then navigate with teams
      setTimeout(() => {
        navigate('/ceremony', { state: { teams } })
      }, 300)
    } catch (err) {
      console.error('Error filling lobby:', err)
    }
    
    setIsFillingLobby(false)
  }

  // Keep gameStateRef updated so the timeout can access fresh data
  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  // Watch for ceremony phase
  useEffect(() => {
    if (gameState?.phase === 'ceremony') {
      navigate('/ceremony')
    }
  }, [gameState?.phase, navigate])

  // Auto-trigger team draw when all players are connected
  useEffect(() => {
    if (allPlayersConnected && !hasTriggeredCeremonyRef.current && gameState?.phase !== 'ceremony') {
      hasTriggeredCeremonyRef.current = true
      // Small delay for dramatic effect
      const timer = setTimeout(async () => {
        // Get fresh player data from ref (not stale closure)
        const currentGameState = gameStateRef.current
        const playerIds = Object.keys(currentGameState?.players || {})
        if (playerIds.length !== 8) return
        
        const shuffled = [...playerIds].sort(() => Math.random() - 0.5)
        const teams = {
          fire: { members: [shuffled[0], shuffled[1]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
          air: { members: [shuffled[2], shuffled[3]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
          water: { members: [shuffled[4], shuffled[5]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null },
          earth: { members: [shuffled[6], shuffled[7]], phase1Complete: false, phase2Complete: false, input1Word: null, input2Word: null }
        }
        
        // Save to Supabase or local
        if (isSupabaseConfigured) {
          await supabaseSetTeams(teams)
          await supabaseSetGamePhase('ceremony')
        } else {
          drawTeams()
        }
        
        // Navigate with teams in state
        navigate('/ceremony', { state: { teams } })
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [allPlayersConnected, drawTeams, gameState?.phase, navigate])

  // Get connected player IDs
  const connectedPlayers = gameState?.players ? Object.keys(gameState.players) : []

  return (
    <PageWrapper className="items-center justify-center p-6">
      <motion.div
        className="max-w-lg w-full text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.h2
          className="font-display text-2xl md:text-3xl text-pearl mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Salle d'attente
        </motion.h2>
        
        <motion.p
          className="font-body text-pearl/60 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {allPlayersConnected 
            ? "Tous les aventuriers sont réunis !"
            : "En attente des autres aventuriers…"
          }
        </motion.p>

        {/* Player count indicator */}
        <motion.div
          className="glass rounded-full px-6 py-3 inline-flex items-center gap-3 mb-10"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="font-display text-gold text-xl">{connectedCount}</span>
          <span className="text-pearl/50">/</span>
          <span className="font-display text-pearl/70 text-xl">8</span>
          <span className="text-pearl/50 text-sm ml-2">joueurs</span>
        </motion.div>

        {/* Avatar grid */}
        <div className="grid grid-cols-4 gap-4 md:gap-6 mb-10">
          {Object.keys(PLAYERS).map((playerId, index) => {
            const isConnected = connectedPlayers.includes(playerId)
            const isCurrentPlayer = currentPlayer?.id === playerId
            
            return (
              <motion.div
                key={playerId}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: isConnected ? 1 : 0.25,
                  scale: 1
                }}
                transition={{ 
                  delay: 0.1 * index,
                  duration: 0.4
                }}
                className={`${isCurrentPlayer ? 'ring-2 ring-gold/50 ring-offset-2 ring-offset-midnight rounded-xl' : ''}`}
              >
                <Avatar 
                  playerId={playerId} 
                  size="sm"
                  isActive={isCurrentPlayer}
                />
                {!isConnected && (
                  <div className="mt-1 text-xs text-pearl/30">
                    {PLAYERS[playerId].name}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Status message */}
        <AnimatePresence mode="wait">
          {allPlayersConnected && (
            <motion.div
              key="all-connected"
              className="glass rounded-xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <motion.div
                className="flex items-center justify-center gap-3 text-gold"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <div className="w-2 h-2 bg-gold rounded-full animate-pulse" />
                <span className="font-display">Préparation de la cérémonie...</span>
                <div className="w-2 h-2 bg-gold rounded-full animate-pulse" />
              </motion.div>
            </motion.div>
          )}
          
          {!allPlayersConnected && (
            <motion.div
              key="waiting"
              className="text-pearl/40 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="inline-flex items-center gap-2"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              >
                <span className="w-1.5 h-1.5 bg-gold/50 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gold/50 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gold/50 rounded-full" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Your status */}
        {currentPlayer && (
          <motion.div
            className="mt-8 text-pearl/50 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Tu es connecté(e) en tant que <span className="text-gold">{currentPlayer.name}</span>
          </motion.div>
        )}

        {/* Dev mode buttons */}
        {isDev && (
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={fillLobbyWithBots}
                disabled={isFillingLobby || allPlayersConnected}
                className="px-4 py-2 text-xs bg-purple-600/20 border border-purple-500/50 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-all disabled:opacity-50"
              >
                {isFillingLobby ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                    Remplissage...
                  </span>
                ) : (
                  `🧪 DEV: Remplir le lobby (${8 - connectedCount} joueurs)`
                )}
              </button>
              
              {allPlayersConnected && (
                <button
                  onClick={() => navigate('/ceremony')}
                  className="px-4 py-2 text-xs bg-green-600/20 border border-green-500/50 text-green-400 rounded-lg hover:bg-green-600/30 transition-all"
                >
                  🧪 DEV: Aller à la cérémonie
                </button>
              )}
              
              <button
                onClick={() => {
                  sessionStorage.clear()
                  window.location.href = '/'
                }}
                className="px-4 py-2 text-xs bg-red-600/20 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-600/30 transition-all"
              >
                🧪 DEV: Reset
              </button>
            </div>

            {/* Team selector for dev mode */}
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="text-xs text-pearl/40 self-center">🧪 Choisir équipe:</span>
              {['fire', 'air', 'water', 'earth'].map((element) => (
                <button
                  key={element}
                  onClick={async () => {
                    await setDevTeam(element)
                    navigate(`/phase-1/${element}`)
                  }}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-all border ${
                    element === 'fire' ? 'bg-fire-500/20 border-fire-500/50 text-fire-400 hover:bg-fire-500/30' :
                    element === 'air' ? 'bg-air-500/20 border-air-500/50 text-air-400 hover:bg-air-500/30' :
                    element === 'water' ? 'bg-water-500/20 border-water-500/50 text-water-400 hover:bg-water-500/30' :
                    'bg-earth-500/20 border-earth-500/50 text-earth-400 hover:bg-earth-500/30'
                  }`}
                >
                  {element === 'fire' ? '🔥 Feu' :
                   element === 'air' ? '💨 Air' :
                   element === 'water' ? '💧 Eau' : '🌍 Terre'}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </PageWrapper>
  )
}

export default Lobby

