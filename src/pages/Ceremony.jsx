import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import Avatar from '../components/Avatar'
import ElementBadge from '../components/ElementBadge'
import { PLAYERS } from '../data/players'
import { ELEMENTS } from '../data/phases'

const Ceremony = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { gameState, currentPlayer } = useGame()
  
  // Get teams from navigation state or gameState
  const teamsFromNav = location.state?.teams
  const teams = teamsFromNav || gameState?.teams
  
  const [stage, setStage] = useState('intro') // intro, drawing, reveal, transition
  const [revealedTeams, setRevealedTeams] = useState([])
  const [playerTeam, setPlayerTeam] = useState(null)

  // Get team data for display
  const getTeamPlayers = (element) => {
    const team = teams?.[element]
    if (!team?.members) return []
    return team.members.map(id => PLAYERS[id]).filter(Boolean)
  }
  
  // Find current player's team
  const findMyTeam = () => {
    if (!teams || !currentPlayer) return null
    for (const [element, team] of Object.entries(teams)) {
      if (team.members?.includes(currentPlayer.id)) {
        return { element, ...team }
      }
    }
    return null
  }

  // Progress through ceremony stages
  useEffect(() => {
    if (stage === 'intro') {
      const timer = setTimeout(() => setStage('drawing'), 3000)
      return () => clearTimeout(timer)
    }
    
    if (stage === 'drawing') {
      // Reveal teams one by one
      const elements = ['fire', 'water', 'earth', 'air']
      
      // Use sequential timeouts instead of interval to avoid closure issues
      const timers = elements.map((element, i) => {
        return setTimeout(() => {
          setRevealedTeams(prev => [...prev, element])
        }, 1500 * (i + 1))
      })
      
      // After all teams revealed, move to next stage
      const finalTimer = setTimeout(() => {
        setStage('reveal')
      }, 1500 * elements.length + 1000)
      
      return () => {
        timers.forEach(t => clearTimeout(t))
        clearTimeout(finalTimer)
      }
    }
    
    if (stage === 'reveal') {
      // Find team inline to avoid stale closure
      let myTeam = null
      if (teams && currentPlayer) {
        for (const [element, team] of Object.entries(teams)) {
          if (team.members?.includes(currentPlayer.id)) {
            myTeam = { element, ...team }
            break
          }
        }
      }
      setPlayerTeam(myTeam)
      
      const timer = setTimeout(() => setStage('transition'), 4000)
      return () => clearTimeout(timer)
    }
    
    if (stage === 'transition') {
      // Find team inline
      let myTeam = null
      if (teams && currentPlayer) {
        for (const [element, team] of Object.entries(teams)) {
          if (team.members?.includes(currentPlayer.id)) {
            myTeam = { element, ...team }
            break
          }
        }
      }
      
      if (myTeam) {
        const timer = setTimeout(() => {
          navigate(`/phase-1/${myTeam.element}`)
        }, 2000)
        return () => clearTimeout(timer)
      } else {
        // Fallback: retry after a short delay (in case state is still syncing)
        const retryTimer = setTimeout(() => {
          // Re-check with latest gameState
          const currentTeams = gameState?.teams
          if (currentTeams && currentPlayer) {
            for (const [element, team] of Object.entries(currentTeams)) {
              if (team.members?.includes(currentPlayer.id)) {
                navigate(`/phase-1/${element}`)
                return
              }
            }
          }
          // If still no team found, go back to lobby
          console.warn('Could not find team for player, returning to lobby')
          navigate('/lobby')
        }, 3000)
        return () => clearTimeout(retryTimer)
      }
    }
  }, [stage, teams, currentPlayer, navigate, gameState])

  return (
    <PageWrapper className="items-center justify-center p-6 overflow-hidden">
      <AnimatePresence mode="wait">
        {/* Stage 1: Intro */}
        {stage === 'intro' && (
          <motion.div
            key="intro"
            className="text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="flex flex-wrap justify-center gap-3 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {Object.keys(PLAYERS).map((playerId, i) => (
                <motion.div
                  key={playerId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                >
                  <Avatar playerId={playerId} size="sm" showName={false} />
                </motion.div>
              ))}
            </motion.div>
            
            <motion.h1
              className="font-display text-3xl md:text-4xl text-pearl mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              Les 8 aventuriers sont réunis
            </motion.h1>
            
            <motion.p
              className="font-body text-gold/80 text-lg italic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              Que le tirage au sort commence...
            </motion.p>
          </motion.div>
        )}

        {/* Stage 2: Drawing teams */}
        {stage === 'drawing' && (
          <motion.div
            key="drawing"
            className="text-center w-full max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.h2
              className="font-display text-2xl text-pearl mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Formation des équipes
            </motion.h2>
            
            <div className="grid grid-cols-2 gap-6">
              {['fire', 'air', 'water', 'earth'].map((element) => {
                const isRevealed = revealedTeams.includes(element)
                const players = getTeamPlayers(element)
                const config = ELEMENTS[element]
                
                return (
                  <motion.div
                    key={element}
                    className={`glass rounded-xl p-4 transition-all duration-500 ${
                      isRevealed ? 'opacity-100' : 'opacity-30'
                    }`}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ 
                      scale: isRevealed ? 1 : 0.95, 
                      opacity: isRevealed ? 1 : 0.3 
                    }}
                    transition={{ duration: 0.5 }}
                  >
                    <ElementBadge element={element} size="sm" />
                    
                    <AnimatePresence>
                      {isRevealed && players.length > 0 && (
                        <motion.div
                          className="flex justify-center gap-2 mt-3"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ delay: 0.3 }}
                        >
                          {players.map((player) => (
                            <motion.div
                              key={player.id}
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                            >
                              <Avatar playerId={player.id} size="sm" showName={true} />
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Stage 3: Reveal player's team */}
        {stage === 'reveal' && playerTeam && (
          <motion.div
            key="reveal"
            className="text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.p
              className="font-body text-pearl/70 mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Tu fais partie de l'équipe
            </motion.p>
            
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.5 }}
            >
              <ElementBadge element={playerTeam.element} size="xl" />
            </motion.div>
            
            <motion.div
              className="flex justify-center gap-6 mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              {playerTeam.members?.map((memberId) => (
                <Avatar 
                  key={memberId} 
                  playerId={memberId} 
                  size="md"
                  isActive={memberId === currentPlayer?.id}
                />
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* Stage 4: Transition */}
        {stage === 'transition' && (
          <motion.div
            key="transition"
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.p
              className="font-display text-xl text-gold mb-4"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              L'aventure commence...
            </motion.p>
            
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  )
}

export default Ceremony

