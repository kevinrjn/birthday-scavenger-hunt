import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../../contexts/GameContext'
import PageWrapper from '../../components/PageWrapper'
import ElementBadge from '../../components/ElementBadge'
import { PHASE1_DATA } from '../../data/phases'

const Phase1Earth = () => {
  const navigate = useNavigate()
  const { gameState, getCurrentTeam, getTeammate } = useGame()
  
  const [selectedA, setSelectedA] = useState(null)
  const [pairs, setPairs] = useState({}) // { aId: bId }
  const [incorrectPair, setIncorrectPair] = useState(null)
  const [allComplete, setAllComplete] = useState(false)
  
  const team = getCurrentTeam()
  const teammate = getTeammate()
  const data = PHASE1_DATA.earth

  // Verify player is on earth team
  useEffect(() => {
    if (team && team.element !== 'earth') {
      navigate(`/phase-1/${team.element}`)
    }
  }, [team, navigate])

  // Check if team has completed Phase 1
  useEffect(() => {
    if (gameState?.teams?.earth?.phase1Complete) {
      navigate('/phase-2/earth/play')
    }
  }, [gameState?.teams?.earth?.phase1Complete, navigate])

  // Check if all pairs are correct
  useEffect(() => {
    if (Object.keys(pairs).length === 10) {
      const allCorrect = Object.entries(pairs).every(
        ([aId, bId]) => data.puzzle.correctPairs[aId] === bId
      )
      if (allCorrect) {
        setAllComplete(true)
      }
    }
  }, [pairs, data.puzzle.correctPairs])

  // Handle item selection
  const handleSelectA = useCallback((item) => {
    setSelectedA(item)
    setIncorrectPair(null)
  }, [])

  const handleSelectB = useCallback((item) => {
    if (!selectedA) return
    
    // Check if this B item is already paired
    const existingPair = Object.entries(pairs).find(([, bId]) => bId === item.id)
    if (existingPair) {
      // Remove the existing pair
      setPairs(prev => {
        const newPairs = { ...prev }
        delete newPairs[existingPair[0]]
        return newPairs
      })
    }
    
    // Check if the pair is correct
    const isCorrect = data.puzzle.correctPairs[selectedA.id] === item.id
    
    if (isCorrect) {
      setPairs(prev => ({ ...prev, [selectedA.id]: item.id }))
      setSelectedA(null)
    } else {
      setIncorrectPair({ a: selectedA.id, b: item.id })
      setTimeout(() => {
        setIncorrectPair(null)
        setSelectedA(null)
        setPairs({}) // Reset all pairs on wrong match
      }, 1000)
    }
  }, [selectedA, pairs, data.puzzle.correctPairs])

  // Check if an item is paired
  const isPairedA = (id) => Object.keys(pairs).includes(String(id))
  const isPairedB = (id) => Object.values(pairs).includes(id)
  const getPairForA = (id) => pairs[id]

  return (
    <PageWrapper className="items-center justify-center p-4 md:p-6">
      {/* Earth ambient effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-earth-900/20 to-transparent" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-earth-600/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 max-w-2xl w-full text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <ElementBadge element="earth" size="md" />
        </motion.div>

        <motion.h2
          className="font-display text-xl md:text-2xl text-pearl mt-4 mb-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Épreuve de la Terre
        </motion.h2>

        {teammate && (
          <motion.p
            className="text-pearl/50 text-sm mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Avec {teammate.name}
          </motion.p>
        )}

        <AnimatePresence mode="wait">
          {!allComplete ? (
            <motion.div
              key="puzzle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <motion.p
                className="font-body text-pearl/80 mb-6 italic text-sm md:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {data.puzzle.instruction}
              </motion.p>

              {/* Association grid */}
              <div className="glass rounded-xl p-4 md:p-6">
                <div className="flex gap-4 md:gap-8">
                  {/* Zone A - Things */}
                  <div className="flex-1">
                    <h3 className="text-earth-400 font-display text-sm mb-3">Choses</h3>
                    <div className="space-y-2">
                      {data.puzzle.zoneA.map((item) => {
                        const isPaired = isPairedA(item.id)
                        const isSelected = selectedA?.id === item.id
                        const isIncorrect = incorrectPair?.a === item.id
                        
                        return (
                          <motion.button
                            key={item.id}
                            className={`w-full py-2 px-3 rounded-lg text-sm transition-all ${
                              isPaired 
                                ? 'bg-earth-600/30 text-earth-300 cursor-default'
                                : isSelected
                                ? 'bg-earth-500/40 text-pearl ring-2 ring-earth-400'
                                : isIncorrect
                                ? 'bg-fire-600/30 text-fire-400'
                                : 'bg-midnight/50 text-pearl/70 hover:bg-earth-900/50 hover:text-pearl'
                            }`}
                            onClick={() => !isPaired && handleSelectA(item)}
                            disabled={isPaired}
                            animate={isIncorrect ? { x: [-5, 5, -5, 5, 0] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            {item.text}
                            {isPaired && (
                              <span className="ml-2 text-xs opacity-60">✓</span>
                            )}
                          </motion.button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Connection indicator */}
                  <div className="flex items-center">
                    <div className="w-8 h-px bg-earth-500/30" />
                  </div>

                  {/* Zone B - What holds them */}
                  <div className="flex-1">
                    <h3 className="text-earth-400 font-display text-sm mb-3">Ce qui maintient</h3>
                    <div className="space-y-2">
                      {data.puzzle.zoneB.map((item) => {
                        const isPaired = isPairedB(item.id)
                        const isIncorrect = incorrectPair?.b === item.id
                        const canSelect = selectedA && !isPaired
                        
                        return (
                          <motion.button
                            key={item.id}
                            className={`w-full py-2 px-3 rounded-lg text-sm transition-all ${
                              isPaired
                                ? 'bg-earth-600/30 text-earth-300 cursor-default'
                                : canSelect
                                ? 'bg-earth-900/50 text-pearl hover:bg-earth-700/40 cursor-pointer'
                                : isIncorrect
                                ? 'bg-fire-600/30 text-fire-400'
                                : 'bg-midnight/50 text-pearl/50 cursor-not-allowed'
                            }`}
                            onClick={() => canSelect && handleSelectB(item)}
                            disabled={isPaired || !canSelect}
                            animate={isIncorrect ? { x: [-5, 5, -5, 5, 0] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            {item.text}
                            {isPaired && (
                              <span className="ml-2 text-xs opacity-60">✓</span>
                            )}
                          </motion.button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-4 pt-4 border-t border-earth-500/20">
                  <p className="text-pearl/50 text-sm">
                    {Object.keys(pairs).length} / 10 associations
                  </p>
                </div>
              </div>

              {/* Instructions */}
              <p className="mt-4 text-pearl/40 text-xs">
                {selectedA 
                  ? `Sélectionne ce qui maintient "${selectedA.text}"`
                  : 'Sélectionne un élément à gauche'}
              </p>
            </motion.div>
          ) : (
            /* All complete - show clue */
            <motion.div
              key="clue"
              className="glass rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="text-earth-400 text-4xl mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                ✓
              </motion.div>
              
              <p className="font-body text-lg text-pearl/90 leading-relaxed italic whitespace-pre-line mb-6">
                {data.clueAfterPuzzle}
              </p>

              <div className="p-4 border border-earth-500/20 rounded-lg">
                <p className="text-pearl/60 text-sm">
                  Trouve l'emplacement caché.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </PageWrapper>
  )
}

export default Phase1Earth

