import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import Avatar from '../components/Avatar'
import { PHASE3_DATA } from '../data/phases'
import { PLAYERS } from '../data/players'

const FinalReveal = () => {
  const { gameState, currentPlayer } = useGame()
  const [stage, setStage] = useState(0) // 0: initial, 1: message reveal, 2: full message
  const [showAvatars, setShowAvatars] = useState(false)

  // Progress through stages
  useEffect(() => {
    const timers = []
    
    // Stage 1: Start message reveal
    timers.push(setTimeout(() => setStage(1), 1500))
    
    // Stage 2: Full message
    timers.push(setTimeout(() => setStage(2), 3500))
    
    // Show avatars
    timers.push(setTimeout(() => setShowAvatars(true), 6000))
    
    return () => timers.forEach(clearTimeout)
  }, [])

  // Split message into lines for animation
  const messageLines = PHASE3_DATA.finalMessage.split('\n\n')

  return (
    <PageWrapper className="items-center justify-center p-6 overflow-hidden">
      {/* Magical background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-midnight via-dusk to-midnight" />
        
        {/* Animated orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(212,165,116,0.15) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
        />
        
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(184,115,51,0.1) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        />
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-gold/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 4 + Math.random() * 4,
              delay: Math.random() * 4,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <motion.div
        className="relative z-10 max-w-lg w-full text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Initial celebration */}
        <AnimatePresence>
          {stage === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <motion.div
                className="text-8xl mb-6"
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 1.5 }}
              >
                🎉
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Message reveal */}
        <AnimatePresence>
          {stage >= 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {messageLines.map((line, index) => (
                <motion.p
                  key={index}
                  className={`font-body leading-relaxed ${
                    index === 0 
                      ? 'font-display text-2xl md:text-3xl text-gold' 
                      : 'text-pearl/90 text-lg'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    delay: index * 0.8,
                    duration: 0.6 
                  }}
                >
                  {line}
                </motion.p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Avatar circle */}
        <AnimatePresence>
          {showAvatars && (
            <motion.div
              className="mt-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex flex-wrap justify-center gap-3">
                {Object.keys(PLAYERS).map((playerId, index) => (
                  <motion.div
                    key={playerId}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: 0.1 * index,
                      type: 'spring',
                      stiffness: 200
                    }}
                  >
                    <Avatar 
                      playerId={playerId} 
                      size="sm"
                      isActive={playerId === currentPlayer?.id}
                    />
                  </motion.div>
                ))}
              </div>
              
              {/* Heart animation */}
              <motion.div
                className="mt-8 text-4xl"
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 1.5,
                  ease: 'easeInOut'
                }}
              >
                💝
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sparkles animation */}
        {stage >= 2 && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={`sparkle-${i}`}
                className="absolute text-lg"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${20 + Math.random() * 60}%`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2 + Math.random() * 2,
                  delay: Math.random() * 3,
                  ease: 'easeInOut',
                }}
              >
                ✨
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </PageWrapper>
  )
}

export default FinalReveal

