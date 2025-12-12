import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import ElementBadge from '../components/ElementBadge'
import { ELEMENTS } from '../data/phases'

const Phase2QR = () => {
  const { element } = useParams()
  const navigate = useNavigate()
  const { currentPlayer, getCurrentTeam, completePhase1, isLoading } = useGame()
  
  const [status, setStatus] = useState('checking') // checking, success, rejected, error
  const team = getCurrentTeam()
  const elementConfig = ELEMENTS[element]

  useEffect(() => {
    // Wait for context to finish loading
    if (isLoading) return

    // If no current player, they need to login first
    if (!currentPlayer) {
      navigate('/')
      return
    }

    // If element is invalid
    if (!element || !ELEMENTS[element]) {
      setStatus('error')
      return
    }

    // If team couldn't be determined, show error
    if (!team) {
      setStatus('error')
      return
    }

    // Check if the scanned QR matches the player's team
    if (team.element === element) {
      setStatus('success')
      
      // Mark Phase 1 as complete for this team (only if not already done)
      if (!team.phase1Complete) {
        completePhase1(element)
      }
      
      // Redirect to Phase 2 after celebration
      const timer = setTimeout(() => {
        navigate(`/phase-2/${element}/play`)
      }, 3500)
      
      return () => clearTimeout(timer)
    } else {
      setStatus('rejected')
    }
  }, [team, element, completePhase1, navigate, currentPlayer, isLoading])

  // Fun rejection messages based on element
  const getRejectionMessage = () => {
    const messages = {
      fire: "Les flammes ne te reconnaissent pas... Tu n'es pas des nôtres !",
      air: "Le vent te repousse doucement... Ce n'est pas ton chemin.",
      water: "Les vagues te repoussent... Tu ne fais pas partie de ce courant.",
      earth: "La terre tremble sous tes pieds... Tu n'appartiens pas à ce sol."
    }
    return messages[element] || "Ce n'est pas ton équipe..."
  }

  // Success messages
  const getSuccessMessage = () => {
    const messages = {
      fire: "Les braises s'illuminent en ta présence !",
      air: "Le vent souffle en ton honneur !",
      water: "Les eaux t'accueillent avec joie !",
      earth: "La terre résonne sous tes pas !"
    }
    return messages[element] || "Bienvenue !"
  }

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Element-themed background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className={`absolute inset-0 opacity-10 ${elementConfig?.bgClass}`}
          style={{ filter: 'blur(100px)' }}
        />
      </div>

      <AnimatePresence mode="wait">
        {status === 'checking' && (
          <motion.div
            key="checking"
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-12 h-12 border-3 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-pearl/70">Vérification...</p>
          </motion.div>
        )}

        {status === 'success' && (
          <motion.div
            key="success"
            className="text-center max-w-md"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Celebration animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <ElementBadge element={element} size="xl" />
            </motion.div>

            <motion.h2
              className={`font-display text-2xl mt-6 mb-3 ${elementConfig?.textClass}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {getSuccessMessage()}
            </motion.h2>

            <motion.p
              className="text-pearl/70 mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Phase 1 terminée avec succès !
            </motion.p>

            {/* Particles effect */}
            <div className="relative h-20">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className={`absolute w-2 h-2 rounded-full ${elementConfig?.bgClass}`}
                  style={{
                    left: '50%',
                    top: '50%',
                  }}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{
                    x: Math.cos((i * 30) * Math.PI / 180) * 80,
                    y: Math.sin((i * 30) * Math.PI / 180) * 80,
                    opacity: 0,
                    scale: [1, 1.5, 0]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    delay: 0.5 + (i * 0.05),
                    ease: 'easeOut'
                  }}
                />
              ))}
            </div>

            <motion.p
              className="text-pearl/50 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              Préparation de la Phase 2...
            </motion.p>
          </motion.div>
        )}

        {status === 'rejected' && (
          <motion.div
            key="rejected"
            className="text-center max-w-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-20 h-20 rounded-full bg-fire-600/20 border border-fire-500/30 flex items-center justify-center mx-auto mb-6"
              animate={{ 
                x: [-5, 5, -5, 5, 0],
                transition: { duration: 0.5 }
              }}
            >
              <span className="text-4xl">🚫</span>
            </motion.div>

            <h2 className="font-display text-xl text-fire-400 mb-3">
              Accès refusé
            </h2>

            <p className="text-pearl/70 mb-8 italic">
              {getRejectionMessage()}
            </p>

            <div className="glass rounded-lg p-4 mb-6">
              <p className="text-pearl/60 text-sm">
                Tu fais partie de l'équipe{' '}
                <span className={team ? ELEMENTS[team.element]?.textClass : ''}>
                  {team ? ELEMENTS[team.element]?.name : '...'}
                </span>
              </p>
            </div>

            <button
              onClick={() => navigate(-1)}
              className="btn btn-ghost"
            >
              Retourner à mon épreuve
            </button>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div
            key="error"
            className="text-center max-w-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-20 h-20 rounded-full bg-fire-600/20 border border-fire-500/30 flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">⚠️</span>
            </div>

            <h2 className="font-display text-xl text-pearl mb-3">
              Erreur de vérification
            </h2>

            <p className="text-pearl/70 mb-8">
              Impossible de vérifier ton équipe. Retourne à la page d'accueil et réessaie.
            </p>

            <button
              onClick={() => navigate('/')}
              className="btn btn-ghost"
            >
              Retour à l'accueil
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  )
}

export default Phase2QR

