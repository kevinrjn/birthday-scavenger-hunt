import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import ElementBadge from '../components/ElementBadge'
import { PHASE2_DATA, ELEMENTS } from '../data/phases'

const Phase2 = () => {
  const { element } = useParams()
  const navigate = useNavigate()
  const { 
    gameState, 
    currentPlayer, 
    getCurrentTeam, 
    getTeammate,
    submitPhase2Input,
    completePhase2,
    normalizeText 
  } = useGame()
  
  const [input1, setInput1] = useState('')
  const [input2, setInput2] = useState('')
  const [input1Validated, setInput1Validated] = useState(false)
  const [input2Validated, setInput2Validated] = useState(false)
  const [showHint2, setShowHint2] = useState(false)
  const [feedback, setFeedback] = useState(null)
  
  const team = getCurrentTeam()
  const teammate = getTeammate()
  const data = PHASE2_DATA[element]
  const partnerData = PHASE2_DATA[data?.partnerElement]
  const teamData = gameState?.teams?.[element]
  const partnerTeamData = gameState?.teams?.[data?.partnerElement]

  // Verify player is on correct team
  useEffect(() => {
    if (team && team.element !== element) {
      navigate(`/phase-2/${team.element}/play`)
    }
  }, [team, element, navigate])

  // Check for existing progress
  useEffect(() => {
    if (teamData?.input1Word) {
      setInput1Validated(true)
    }
    if (teamData?.input2Word) {
      setInput2Validated(true)
    }
  }, [teamData])

  // Show hint 2 only if this team validated AFTER partner team
  // (i.e., only the second team to validate sees the hint)
  useEffect(() => {
    if (partnerTeamData?.input1Word && teamData?.input1Word) {
      // Both teams have validated - check who validated second
      const partnerValidatedAt = partnerTeamData.input1ValidatedAt || 0
      const thisTeamValidatedAt = teamData.input1ValidatedAt || 0
      
      // Only show hint if this team validated after the partner
      if (thisTeamValidatedAt > partnerValidatedAt) {
        setShowHint2(true)
      }
    }
  }, [partnerTeamData?.input1Word, partnerTeamData?.input1ValidatedAt, teamData?.input1Word, teamData?.input1ValidatedAt])

  // Check if Phase 2 is complete
  useEffect(() => {
    if (input1Validated && input2Validated) {
      completePhase2(element)
      setTimeout(() => navigate('/phase-3'), 2000)
    }
  }, [input1Validated, input2Validated, completePhase2, element, navigate])

  // Validate input 1
  const validateInput1 = useCallback(() => {
    const normalized = normalizeText(input1)
    const expected = normalizeText(data.word)
    
    if (normalized === expected) {
      setInput1Validated(true)
      submitPhase2Input(element, 1, input1)
      setFeedback({ type: 'success', message: 'Mot validé !' })
      setTimeout(() => setFeedback(null), 2000)
    } else {
      setFeedback({ type: 'error', message: 'Ce n\'est pas le bon mot...' })
      setTimeout(() => setFeedback(null), 2000)
    }
  }, [input1, data?.word, normalizeText, submitPhase2Input, element])

  // Validate input 2
  const validateInput2 = useCallback(() => {
    const normalized = normalizeText(input2)
    const expected = normalizeText(data.partnerWord)
    
    if (normalized === expected) {
      setInput2Validated(true)
      submitPhase2Input(element, 2, input2)
      setFeedback({ type: 'success', message: 'Phase 2 terminée !' })
    } else {
      setFeedback({ type: 'error', message: 'Ce n\'est pas le bon mot...' })
      setTimeout(() => setFeedback(null), 2000)
    }
  }, [input2, data?.partnerWord, normalizeText, submitPhase2Input, element])

  if (!data) {
    return (
      <PageWrapper className="items-center justify-center">
        <p className="text-pearl/50">Chargement...</p>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Element-themed background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 opacity-10 ${ELEMENTS[element]?.bgClass} blur-3xl rounded-full`}
        />
      </div>

      <motion.div
        className="relative z-10 max-w-md w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <ElementBadge element={element} size="md" />
          </motion.div>

          <motion.h2
            className="font-display text-xl text-pearl mt-4 mb-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Phase 2 — Collaboration
          </motion.h2>

          {teammate && (
            <motion.p
              className="text-pearl/50 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Avec {teammate.name}
            </motion.p>
          )}
        </div>

        {/* Riddle */}
        <motion.div
          className="glass rounded-xl p-6 mb-6"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="font-body text-pearl/90 leading-relaxed italic whitespace-pre-line">
            {data.riddle}
          </p>
        </motion.div>

        {/* Input 1 */}
        <motion.div
          className="glass rounded-xl p-6 mb-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <label className="block text-pearl/60 text-sm mb-3">
            Premier mot trouvé :
          </label>
          
          {input1Validated ? (
            <div className={`flex items-center justify-center gap-3 py-3 rounded-lg ${ELEMENTS[element]?.bgClass} bg-opacity-20`}>
              <span className="text-2xl">✓</span>
              <span className={`font-mono text-lg ${ELEMENTS[element]?.textClass}`}>
                {teamData?.input1Word || input1.toUpperCase()}
              </span>
            </div>
          ) : (
            <div className="flex gap-3">
              <input
                type="text"
                value={input1}
                onChange={(e) => setInput1(e.target.value)}
                placeholder="Mot..."
                className="flex-1 text-center font-mono text-lg uppercase"
              />
              <button
                onClick={validateInput1}
                className={`btn btn-${element}`}
                disabled={!input1.trim()}
              >
                Valider
              </button>
            </div>
          )}
        </motion.div>

        {/* Hint after input 1 is validated */}
        <AnimatePresence>
          {input1Validated && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {/* Hint line 1 */}
              <motion.div
                className="glass rounded-xl p-4 mb-4 border border-gold/20"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-gold/80 text-sm italic">
                  {data.hintLine1}
                </p>
              </motion.div>

              {/* Hint line 2 - only if partner team validated their input 1 */}
              {showHint2 && (
                <motion.div
                  className="glass rounded-xl p-4 mb-4 border border-gold/30"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-gold text-sm italic">
                    {data.hintLine2}
                  </p>
                </motion.div>
              )}

              {/* Input 2 - always shown after input 1 is validated */}
              <motion.div
                className="glass rounded-xl p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-pearl/60 text-sm mb-3">
                  Deuxième mot :
                </label>
                
                {input2Validated ? (
                  <div className={`flex items-center justify-center gap-3 py-3 rounded-lg ${ELEMENTS[element]?.bgClass} bg-opacity-20`}>
                    <span className="text-2xl">✓</span>
                    <span className={`font-mono text-lg ${ELEMENTS[element]?.textClass}`}>
                      {teamData?.input2Word || input2.toUpperCase()}
                    </span>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={input2}
                      onChange={(e) => setInput2(e.target.value)}
                      placeholder="Mot..."
                      className="flex-1 text-center font-mono text-lg uppercase"
                    />
                    <button
                      onClick={validateInput2}
                      className={`btn btn-${element}`}
                      disabled={!input2.trim()}
                    >
                      Valider
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Feedback toast */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full ${
                feedback.type === 'success' 
                  ? 'bg-green-600/90 text-white' 
                  : 'bg-fire-600/90 text-white'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Completion message */}
        <AnimatePresence>
          {input1Validated && input2Validated && (
            <motion.div
              className="fixed inset-0 bg-midnight/90 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <motion.div
                  className={`text-6xl mb-4`}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.3 }}
                >
                  {ELEMENTS[element]?.icon}
                </motion.div>
                
                <h2 className={`font-display text-2xl mb-2 ${ELEMENTS[element]?.textClass}`}>
                  Phase 2 terminée !
                </h2>
                
                <p className="text-pearl/70">
                  Préparation de la phase finale...
                </p>
                
                <div className="mt-4">
                  <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </PageWrapper>
  )
}

export default Phase2

