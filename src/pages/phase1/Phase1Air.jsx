import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { useGame } from '../../contexts/GameContext'
import PageWrapper from '../../components/PageWrapper'
import ElementBadge from '../../components/ElementBadge'
import { PHASE1_DATA } from '../../data/phases'

const Phase1Air = () => {
  const navigate = useNavigate()
  const { gameState, getCurrentTeam, getTeammate, normalizeText } = useGame()
  
  const [letters, setLetters] = useState([])
  const [solved, setSolved] = useState(false)
  const [showClue, setShowClue] = useState(false)
  const [shake, setShake] = useState(false)
  
  const team = getCurrentTeam()
  const teammate = getTeammate()
  const data = PHASE1_DATA.air

  // Initialize scrambled letters
  useEffect(() => {
    const shuffled = [...data.puzzle.letters]
      .map((letter, index) => ({ id: index, letter }))
      .sort(() => Math.random() - 0.5)
    setLetters(shuffled)
  }, [data.puzzle.letters])

  // Verify player is on air team
  useEffect(() => {
    if (team && team.element !== 'air') {
      navigate(`/phase-1/${team.element}`)
    }
  }, [team, navigate])

  // Check if team has completed Phase 1
  useEffect(() => {
    if (gameState?.teams?.air?.phase1Complete) {
      navigate('/phase-2/air/play')
    }
  }, [gameState?.teams?.air?.phase1Complete, navigate])

  // Check answer
  const checkAnswer = useCallback(() => {
    const currentWord = letters.map(l => l.letter).join('')
    if (normalizeText(currentWord) === normalizeText(data.puzzle.answer)) {
      setSolved(true)
      setTimeout(() => setShowClue(true), 1000)
    } else {
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
  }, [letters, data.puzzle.answer, normalizeText])

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Air ambient effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/4 right-1/4 w-72 h-72 bg-air-400/10 rounded-full blur-3xl"
          animate={{ 
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0]
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
        />
        <motion.div
          className="absolute bottom-1/3 left-1/3 w-48 h-48 bg-air-500/5 rounded-full blur-3xl"
          animate={{ 
            x: [0, -40, 20, 0],
            y: [0, 40, -30, 0]
          }}
          transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
        />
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
          <ElementBadge element="air" size="lg" />
        </motion.div>

        <motion.h2
          className="font-display text-2xl text-pearl mt-6 mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Épreuve de l'Air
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

        <AnimatePresence mode="wait">
          {!showClue ? (
            <motion.div
              key="puzzle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Instruction */}
              <motion.p
                className="font-body text-pearl/80 mb-8 italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                {data.puzzle.instruction}
              </motion.p>

              {/* Letter tiles */}
              <motion.div
                className={`glass rounded-xl p-6 ${shake ? 'animate-shake' : ''}`}
                animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <Reorder.Group
                  axis="x"
                  values={letters}
                  onReorder={setLetters}
                  className="flex justify-center gap-2 flex-wrap"
                >
                  {letters.map((item) => (
                    <Reorder.Item
                      key={item.id}
                      value={item}
                      className="w-12 h-14 glass rounded-lg flex items-center justify-center cursor-grab active:cursor-grabbing"
                      whileDrag={{ scale: 1.1, zIndex: 10 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <span className="font-mono text-2xl text-air-400 font-semibold">
                        {item.letter}
                      </span>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>

                {/* Current word preview */}
                <div className="mt-6 pt-4 border-t border-air-500/20">
                  <p className="text-pearl/50 text-xs mb-2">Mot actuel :</p>
                  <p className="font-mono text-xl text-air-300 tracking-widest">
                    {letters.map(l => l.letter).join('')}
                  </p>
                </div>
              </motion.div>

              {/* Validate button */}
              <motion.button
                className="btn btn-air mt-6"
                onClick={checkAnswer}
                disabled={solved}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                {solved ? 'Résolu !' : 'Valider'}
              </motion.button>

              <p className="mt-4 text-pearl/40 text-xs">
                Glisse les lettres pour les réorganiser
              </p>
            </motion.div>
          ) : (
            /* Show clue after solving */
            <motion.div
              key="clue"
              className="glass rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="text-air-400 text-4xl mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                ✓
              </motion.div>
              
              <p className="font-body text-lg text-pearl/90 leading-relaxed italic mb-6">
                {data.clueAfterPuzzle}
              </p>

              <div className="p-4 border border-air-500/20 rounded-lg">
                <p className="text-pearl/60 text-sm">
                  Trouve l'emplacement caché et scanne le QR code pour continuer.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Shake animation styles */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-10px); }
          80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </PageWrapper>
  )
}

export default Phase1Air

