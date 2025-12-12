import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useGame } from '../../contexts/GameContext'
import PageWrapper from '../../components/PageWrapper'
import ElementBadge from '../../components/ElementBadge'
import { PHASE1_DATA } from '../../data/phases'

const Phase1Fire = () => {
  const navigate = useNavigate()
  const { gameState, getCurrentTeam, getTeammate } = useGame()
  
  const team = getCurrentTeam()
  const teammate = getTeammate()
  const data = PHASE1_DATA.fire

  // Verify player is on fire team
  useEffect(() => {
    if (team && team.element !== 'fire') {
      navigate(`/phase-1/${team.element}`)
    }
  }, [team, navigate])

  // Check if team has completed Phase 1 (teammate scanned QR)
  useEffect(() => {
    if (gameState?.teams?.fire?.phase1Complete) {
      navigate('/phase-2/fire/play')
    }
  }, [gameState?.teams?.fire?.phase1Complete, navigate])

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Fire ambient effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-fire-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-fire-600/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 max-w-md w-full text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <ElementBadge element="fire" size="lg" />
        </motion.div>

        <motion.h2
          className="font-display text-2xl text-pearl mt-6 mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Épreuve du Feu
        </motion.h2>

        {teammate && (
          <motion.p
            className="text-pearl/50 text-sm mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Avec {teammate.name}
          </motion.p>
        )}

        {/* Riddle */}
        <motion.div
          className="glass rounded-xl p-6 mb-8"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="font-body text-lg text-pearl/90 leading-relaxed whitespace-pre-line italic">
            {data.riddle}
          </p>
        </motion.div>

        {/* Instructions */}
        <motion.div
          className="mt-10 p-4 border border-fire-500/20 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-pearl/60 text-sm">
            Trouve l'emplacement caché et scanne le QR code pour continuer.
          </p>
        </motion.div>
      </motion.div>
    </PageWrapper>
  )
}

export default Phase1Fire

