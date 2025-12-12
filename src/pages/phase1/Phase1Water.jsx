import { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../../contexts/GameContext'
import PageWrapper from '../../components/PageWrapper'
import ElementBadge from '../../components/ElementBadge'
import { PHASE1_DATA } from '../../data/phases'

const Phase1Water = () => {
  const navigate = useNavigate()
  const { gameState, getCurrentTeam, getTeammate } = useGame()
  
  const [sequenceIndex, setSequenceIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [userInput, setUserInput] = useState('')
  const [droppedCount, setDroppedCount] = useState(0)
  const [dropOrder, setDropOrder] = useState([])
  const [showFeedback, setShowFeedback] = useState(null)
  const [allComplete, setAllComplete] = useState(false)
  
  const containerRef = useRef(null)
  
  const team = getCurrentTeam()
  const teammate = getTeammate()
  const data = PHASE1_DATA.water
  const currentSequence = data.puzzle.sequences[sequenceIndex]

  // Verify player is on water team
  useEffect(() => {
    if (team && team.element !== 'water') {
      navigate(`/phase-1/${team.element}`)
    }
  }, [team, navigate])

  // Check if team has completed Phase 1
  useEffect(() => {
    if (gameState?.teams?.water?.phase1Complete) {
      navigate('/phase-2/water/play')
    }
  }, [gameState?.teams?.water?.phase1Complete, navigate])

  // Play sequence animation
  const playSequence = useCallback(() => {
    setIsPlaying(true)
    setDroppedCount(0)
    setDropOrder([])
    setUserInput('')
    setShowFeedback(null)

    // Use recursive setTimeout for more reliable sequencing
    const dropNext = (index) => {
      if (index < currentSequence.length) {
        setDropOrder(prev => [...prev, currentSequence[index]])
        setDroppedCount(index + 1)
        setTimeout(() => dropNext(index + 1), 600)
      } else {
        setTimeout(() => setIsPlaying(false), 500)
      }
    }

    // Start the sequence after a brief delay
    setTimeout(() => dropNext(0), 300)
  }, [currentSequence])

  // Validate user input
  const validateInput = useCallback(() => {
    const userSequence = userInput.split('-').map(n => parseInt(n.trim()))
    const isCorrect = userSequence.length === currentSequence.length &&
      userSequence.every((num, idx) => num === currentSequence[idx])

    if (isCorrect) {
      setShowFeedback('correct')
      setTimeout(() => {
        if (sequenceIndex < data.puzzle.sequences.length - 1) {
          setSequenceIndex(prev => prev + 1)
          setShowFeedback(null)
          setUserInput('')
          setDropOrder([])
          setDroppedCount(0)
        } else {
          setAllComplete(true)
        }
      }, 1500)
    } else {
      setShowFeedback('incorrect')
      setTimeout(() => setShowFeedback(null), 2000)
    }
  }, [userInput, currentSequence, sequenceIndex, data.puzzle.sequences.length])

  // Ripple effect component
  const Ripple = ({ delay }) => (
    <motion.div
      className="absolute w-full h-full rounded-full border border-water-400/30"
      initial={{ scale: 0.5, opacity: 0.8 }}
      animate={{ scale: 2, opacity: 0 }}
      transition={{ delay, duration: 1, ease: 'easeOut' }}
    />
  )

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Water ambient effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-water-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        className="relative z-10 max-w-md w-full text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        ref={containerRef}
      >
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <ElementBadge element="water" size="lg" />
        </motion.div>

        <motion.h2
          className="font-display text-2xl text-pearl mt-6 mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Épreuve de l'Eau
        </motion.h2>

        {teammate && (
          <motion.p
            className="text-pearl/50 text-sm mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Avec {teammate.name}
          </motion.p>
        )}

        {/* Progress indicator */}
        <div className="flex justify-center gap-2 mb-6">
          {data.puzzle.sequences.map((_, idx) => (
            <div
              key={idx}
              className={`w-3 h-3 rounded-full transition-all ${
                idx < sequenceIndex ? 'bg-water-400' :
                idx === sequenceIndex ? 'bg-water-400/50 ring-2 ring-water-400' :
                'bg-water-900/50'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {!allComplete ? (
            <motion.div
              key="puzzle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <motion.p
                className="font-body text-pearl/80 mb-6 italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {data.puzzle.instruction}
              </motion.p>

              {/* Droplet animation area */}
              <div className="glass rounded-xl p-6 mb-6 relative min-h-[280px]">
                {/* Grid container for aligned droplets and buckets */}
                <div className="grid grid-cols-8 gap-2 justify-items-center">
                  {/* Droplets row */}
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                    const hasDropped = dropOrder.includes(num)
                    
                    return (
                      <div key={num} className="h-12 flex items-center justify-center">
                        <motion.div
                          className="droplet"
                          initial={{ y: 0, opacity: 1 }}
                          animate={hasDropped ? {
                            y: 180,
                            opacity: 1,
                            transition: { duration: 0.5, ease: 'easeIn' }
                          } : {}}
                        >
                          <span className="relative z-10">{num}</span>
                        </motion.div>
                      </div>
                    )
                  })}
                </div>

                {/* Buckets - positioned at bottom, same grid */}
                <div className="absolute bottom-4 left-6 right-6 grid grid-cols-8 gap-2 justify-items-center">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                    <div key={num} className="bucket" />
                  ))}
                </div>

                {/* Ripple effect on correct answer */}
                {showFeedback === 'correct' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Ripple delay={0} />
                    <Ripple delay={0.2} />
                    <Ripple delay={0.4} />
                  </div>
                )}
              </div>

              {/* Controls */}
              {!isPlaying && droppedCount === 0 && (
                <motion.button
                  className="btn btn-water"
                  onClick={playSequence}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  Lancer la séquence {sequenceIndex + 1}
                </motion.button>
              )}

              {!isPlaying && droppedCount === 8 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-pearl/60 text-sm mb-3">
                    Entre l'ordre des gouttes (ex: 3-1-7-4-2-8-5-6)
                  </p>
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="X-X-X-X-X-X-X-X"
                    className="w-full text-center font-mono text-lg mb-4"
                  />
                  
                  <div className="flex gap-3 justify-center">
                    <button
                      className="btn btn-ghost"
                      onClick={playSequence}
                    >
                      Revoir
                    </button>
                    <button
                      className="btn btn-water"
                      onClick={validateInput}
                      disabled={!userInput.trim()}
                    >
                      Valider
                    </button>
                  </div>

                  {/* Feedback */}
                  <AnimatePresence>
                    {showFeedback === 'incorrect' && (
                      <motion.p
                        className="mt-4 text-fire-400 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        Ce n'est pas le bon ordre. Réessaie !
                      </motion.p>
                    )}
                    {showFeedback === 'correct' && (
                      <motion.p
                        className="mt-4 text-water-400 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        Parfait ! Séquence réussie.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* All sequences complete - show clue */
            <motion.div
              key="clue"
              className="glass rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="text-water-400 text-4xl mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                ✓
              </motion.div>
              
              <p className="font-body text-lg text-pearl/90 leading-relaxed italic whitespace-pre-line mb-6">
                {data.clueAfterPuzzle}
              </p>

              <div className="p-4 border border-water-500/20 rounded-lg">
                <p className="text-pearl/60 text-sm">
                  Trouve l'emplacement caché et scanne le QR code pour continuer.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </PageWrapper>
  )
}

export default Phase1Water

