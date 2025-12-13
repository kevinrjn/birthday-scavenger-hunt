import { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'
import Avatar from '../components/Avatar'
import { PHASE3_DATA } from '../data/phases'
import { PLAYERS } from '../data/players'

const Phase3 = () => {
  const navigate = useNavigate()
  const { 
    gameState, 
    currentPlayer, 
    revealStar,
    confirmLetterFound,
    allLettersFound,
    confirmWordValidated,
    allWordsValidated,
    foundTreasure,
    allFoundTreasure,
    normalizeText,
    devRevealAllStars,
    devAllLettersFound,
    devAllWordsValidated,
    isDev
  } = useGame()
  
  const [myRiddle, setMyRiddle] = useState(null)
  const [finalWord, setFinalWord] = useState('')
  const [hasFoundTreasure, setHasFoundTreasure] = useState(false)
  const [feedback, setFeedback] = useState(null)

  // Assign riddles to players (deterministic based on player order)
  const playerRiddleMap = useMemo(() => {
    const playerIds = Object.keys(PLAYERS)
    const map = {}
    playerIds.forEach((id, index) => {
      map[id] = PHASE3_DATA.riddles[index]
    })
    return map
  }, [])

  // Get current player's riddle
  const currentRiddle = currentPlayer ? playerRiddleMap[currentPlayer.id] : null

  // Star positions in constellation pattern
  const starPositions = useMemo(() => {
    const playerIds = Object.keys(PLAYERS)
    // Create a constellation-like pattern
    const positions = [
      { x: 20, y: 15 },   // Top left
      { x: 50, y: 8 },    // Top center
      { x: 80, y: 15 },   // Top right
      { x: 30, y: 40 },   // Middle left
      { x: 70, y: 40 },   // Middle right
      { x: 15, y: 70 },   // Bottom left
      { x: 50, y: 75 },   // Bottom center
      { x: 85, y: 70 },   // Bottom right
    ]
    
    const map = {}
    playerIds.forEach((id, index) => {
      map[id] = positions[index]
    })
    return map
  }, [])

  // Check if current player has revealed their star
  const hasRevealed = gameState?.players?.[currentPlayer?.id]?.starRevealed

  // Check if current player has found their letter
  const hasFoundLetter = gameState?.players?.[currentPlayer?.id]?.letterFound

  // Check if current player has validated the word
  const hasValidatedWord = gameState?.players?.[currentPlayer?.id]?.wordValidated

  // Count revealed stars
  const revealedCount = useMemo(() => {
    if (!gameState?.players) return 0
    return Object.values(gameState.players).filter(p => p.starRevealed).length
  }, [gameState?.players])

  // Count found letters
  const lettersFoundCount = useMemo(() => {
    if (!gameState?.players) return 0
    return Object.values(gameState.players).filter(p => p.letterFound).length
  }, [gameState?.players])

  // Count validated words
  const wordsValidatedCount = useMemo(() => {
    if (!gameState?.players) return 0
    return Object.values(gameState.players).filter(p => p.wordValidated).length
  }, [gameState?.players])

  // All stars revealed = can show riddles
  const allStarsRevealed = revealedCount === 8

  // Show riddle only when all 8 stars are revealed AND current player has revealed AND hasn't found letter yet
  useEffect(() => {
    if (allStarsRevealed && hasRevealed && !hasFoundLetter && !myRiddle) {
      setMyRiddle(currentRiddle)
    }
    // Clear riddle if player has found letter
    if (hasFoundLetter && myRiddle) {
      setMyRiddle(null)
    }
  }, [allStarsRevealed, hasRevealed, hasFoundLetter, myRiddle, currentRiddle])

  // Check for all found treasure -> navigate to final
  useEffect(() => {
    if (allFoundTreasure()) {
      navigate('/final')
    }
  }, [allFoundTreasure, navigate])

  // Handle star tap - only marks as revealed, doesn't show riddle yet
  const handleStarTap = useCallback((playerId) => {
    if (playerId !== currentPlayer?.id) return
    if (hasRevealed) return
    
    revealStar()
  }, [currentPlayer?.id, hasRevealed, revealStar])

  // Handle letter found - confirm the player found their letter
  const handleLetterFound = useCallback(() => {
    confirmLetterFound()
  }, [confirmLetterFound])

  // Validate final word
  const validateFinalWord = useCallback(() => {
    const normalized = normalizeText(finalWord)
    const expected = normalizeText(PHASE3_DATA.finalWord)
    
    if (normalized === expected) {
      confirmWordValidated()
      setFeedback({ type: 'success', message: 'Le mot est correct !' })
      setTimeout(() => setFeedback(null), 2000)
    } else {
      setFeedback({ type: 'error', message: 'Ce n\'est pas le bon mot...' })
      setTimeout(() => setFeedback(null), 2000)
    }
  }, [finalWord, normalizeText, confirmWordValidated])

  // Handle treasure found
  const handleTreasureFound = useCallback(() => {
    setHasFoundTreasure(true)
    foundTreasure()
  }, [foundTreasure])

  return (
    <PageWrapper className="items-center justify-center p-4 md:p-6">
      {/* Starry background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-midnight via-dusk to-midnight" />
        {/* Ambient stars */}
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-pearl/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.2, 1]
            }}
            transition={{
              repeat: Infinity,
              duration: 2 + Math.random() * 3,
              delay: Math.random() * 2
            }}
          />
        ))}
      </div>

      <motion.div
        className="relative z-10 max-w-lg w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header */}
        <motion.div
          className="text-center mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h2 className="font-display text-2xl text-pearl mb-2">
            Phase Finale
          </h2>
          <p className="font-body text-pearl/60 text-sm italic whitespace-pre-line">
            {PHASE3_DATA.instruction}
          </p>
        </motion.div>

        {/* Constellation */}
        <motion.div
          className="glass rounded-2xl p-4 relative"
          style={{ aspectRatio: '1' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          {/* Connection lines (subtle) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
            <line x1="20%" y1="15%" x2="50%" y2="8%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="50%" y1="8%" x2="80%" y2="15%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="20%" y1="15%" x2="30%" y2="40%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="80%" y1="15%" x2="70%" y2="40%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="30%" y1="40%" x2="70%" y2="40%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="30%" y1="40%" x2="15%" y2="70%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="70%" y1="40%" x2="85%" y2="70%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="15%" y1="70%" x2="50%" y2="75%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
            <line x1="50%" y1="75%" x2="85%" y2="70%" stroke="rgba(212,165,116,0.1)" strokeWidth="1" />
          </svg>

          {/* Stars */}
          {Object.entries(starPositions).map(([playerId, pos]) => {
            const isMe = playerId === currentPlayer?.id
            const playerData = gameState?.players?.[playerId]
            const isRevealed = playerData?.starRevealed
            const canTap = isMe && !hasRevealed
            
            return (
              <button
                key={playerId}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${canTap ? 'cursor-pointer' : 'cursor-default'}`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => handleStarTap(playerId)}
                disabled={!canTap}
              >
                {/* Star glow */}
                <motion.div
                  className={`absolute inset-0 rounded-full ${
                    isRevealed 
                      ? 'bg-gold/30' 
                      : isMe 
                      ? 'bg-gold/50' 
                      : 'bg-pearl/10'
                  }`}
                  style={{ filter: 'blur(8px)', transform: 'scale(1.5)' }}
                  animate={isMe && !hasRevealed ? {
                    scale: [1.5, 2, 1.5],
                    opacity: [0.5, 0.8, 0.5]
                  } : {}}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
                
                {/* Star body */}
                <motion.div
                  className={`relative w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center ${
                    isRevealed 
                      ? 'bg-gradient-to-br from-gold to-copper' 
                      : isMe
                      ? 'bg-gradient-to-br from-gold/80 to-copper/80 ring-2 ring-gold'
                      : 'bg-gradient-to-br from-pearl/20 to-pearl/10'
                  }`}
                  animate={isRevealed ? {
                    boxShadow: ['0 0 10px rgba(212,165,116,0.3)', '0 0 20px rgba(212,165,116,0.5)', '0 0 10px rgba(212,165,116,0.3)']
                  } : {}}
                  whileHover={canTap ? { scale: 1.15 } : {}}
                  whileTap={canTap ? { scale: 0.95 } : {}}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  {isRevealed ? (
                    <span className="text-midnight font-display font-bold text-xs">✓</span>
                  ) : (
                    <span className="text-[10px] text-pearl/70 font-body truncate px-1">
                      {PLAYERS[playerId]?.name?.charAt(0)}
                    </span>
                  )}
                </motion.div>
                
                {/* Player name */}
                <span className={`absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap ${
                  isMe ? 'text-gold' : 'text-pearl/50'
                }`}>
                  {PLAYERS[playerId]?.name}
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* Progress */}
        <motion.div
          className="text-center mt-4 text-pearl/50 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {revealedCount} / 8 étoiles révélées
        </motion.div>

        {/* Waiting for all stars to be revealed */}
        <AnimatePresence>
          {hasRevealed && !allStarsRevealed && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold to-copper flex items-center justify-center"
                  animate={{
                    boxShadow: ['0 0 20px rgba(212,165,116,0.3)', '0 0 40px rgba(212,165,116,0.6)', '0 0 20px rgba(212,165,116,0.3)']
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <span className="text-2xl">⭐</span>
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-2">
                  Ton étoile est prête
                </h3>
                
                <p className="text-pearl/70 text-sm mb-4">
                  En attente que tous touchent leur étoile...
                </p>
                
                <p className="text-pearl/50 text-lg font-display">
                  {revealedCount} / 8
                </p>
                
                <div className="mt-6">
                  <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                </div>

                {/* Dev mode: simulate all stars - COMMENTED OUT FOR PRODUCTION
                {isDev && (
                  <button
                    onClick={devRevealAllStars}
                    className="mt-6 px-4 py-2 bg-purple-600/80 text-white rounded-lg text-sm hover:bg-purple-500 transition-colors"
                  >
                    [DEV] Révéler toutes les étoiles
                  </button>
                )}
                */}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* My riddle modal */}
        <AnimatePresence>
          {myRiddle && !hasFoundLetter && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="glass rounded-2xl p-6 max-w-sm w-full text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
              >
                <motion.div
                  className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-gold to-copper flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                >
                  <span className="text-2xl">⭐</span>
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-4">Ton indice</h3>
                
                <p className="font-body text-pearl/90 italic leading-relaxed mb-6 whitespace-pre-line">
                  {myRiddle.riddle}
                </p>
                
                <p className="text-pearl/60 text-sm mb-6">
                  Trouve la lettre cachée à cet endroit.
                </p>
                
                <button
                  onClick={handleLetterFound}
                  className="btn btn-primary w-full"
                >
                  J'ai trouvé ma lettre
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Waiting for all letters to be found */}
        <AnimatePresence>
          {hasFoundLetter && !allLettersFound() && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold to-copper flex items-center justify-center"
                  animate={{
                    boxShadow: ['0 0 20px rgba(212,165,116,0.3)', '0 0 40px rgba(212,165,116,0.6)', '0 0 20px rgba(212,165,116,0.3)']
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <span className="text-2xl font-display text-midnight">{currentRiddle?.letter}</span>
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-2">
                  Ta lettre est prête
                </h3>
                
                <p className="text-pearl/70 text-sm mb-4">
                  En attente que tous trouvent leur lettre...
                </p>
                
                <p className="text-pearl/50 text-lg font-display">
                  {lettersFoundCount} / 8
                </p>
                
                <div className="mt-6">
                  <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                </div>

                {/* Dev mode: simulate all letters found - COMMENTED OUT FOR PRODUCTION
                {isDev && (
                  <button
                    onClick={devAllLettersFound}
                    className="mt-6 px-4 py-2 bg-purple-600/80 text-white rounded-lg text-sm hover:bg-purple-500 transition-colors"
                  >
                    [DEV] Toutes les lettres trouvées
                  </button>
                )}
                */}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Final word input - shown only when all letters are found and player hasn't validated yet */}
        <AnimatePresence>
          {allLettersFound() && !hasValidatedWord && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="glass rounded-2xl p-6 max-w-sm w-full text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="text-4xl mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                >
                  ✨
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-4">
                  Le mot final
                </h3>
                
                <p className="text-pearl/70 text-sm mb-6">
                  Rassemblez vos 8 lettres et formez le mot secret.
                </p>
                
                <input
                  type="text"
                  value={finalWord}
                  onChange={(e) => setFinalWord(e.target.value.toUpperCase())}
                  placeholder="_ _ _ _ _ _ _ _"
                  className="w-full text-center font-mono text-2xl tracking-widest mb-6"
                />
                
                <button
                  onClick={validateFinalWord}
                  className="btn btn-primary w-full"
                  disabled={!finalWord.trim()}
                >
                  Valider le mot
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Waiting for all words to be validated */}
        <AnimatePresence>
          {hasValidatedWord && !allWordsValidated() && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold to-copper flex items-center justify-center"
                  animate={{
                    boxShadow: ['0 0 20px rgba(212,165,116,0.3)', '0 0 40px rgba(212,165,116,0.6)', '0 0 20px rgba(212,165,116,0.3)']
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <span className="text-2xl">✓</span>
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-2">
                  Mot validé !
                </h3>
                
                <p className="text-pearl/70 text-sm mb-4">
                  En attente que tous valident le mot...
                </p>
                
                <p className="text-pearl/50 text-lg font-display">
                  {wordsValidatedCount} / 8
                </p>
                
                <div className="mt-6">
                  <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                </div>

                {/* Dev mode: simulate all words validated - COMMENTED OUT FOR PRODUCTION
                {isDev && (
                  <button
                    onClick={devAllWordsValidated}
                    className="mt-6 px-4 py-2 bg-purple-600/80 text-white rounded-lg text-sm hover:bg-purple-500 transition-colors"
                  >
                    [DEV] Tous les mots validés
                  </button>
                )}
                */}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Treasure found confirmation - shown only when ALL have validated */}
        <AnimatePresence>
          {allWordsValidated() && !hasFoundTreasure && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="glass rounded-2xl p-6 max-w-sm w-full text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="text-5xl mb-4"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring' }}
                >
                  🎁
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-4">
                  Félicitations !
                </h3>
                
                <p className="font-body text-pearl/90 italic leading-relaxed mb-6 whitespace-pre-line">
                  {PHASE3_DATA.treasureClue}
                </p>
                
                <button
                  onClick={handleTreasureFound}
                  className="btn btn-primary w-full text-lg py-4"
                >
                  J'ai trouvé le butin
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Waiting for others */}
        <AnimatePresence>
          {hasFoundTreasure && (
            <motion.div
              className="fixed inset-0 bg-midnight/95 flex items-center justify-center p-6 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <motion.div
                  className="text-5xl mb-6"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  ✨
                </motion.div>
                
                <h3 className="font-display text-xl text-gold mb-2">
                  En attente des autres aventuriers...
                </h3>
                
                <p className="text-pearl/60 text-sm">
                  Tous doivent trouver le butin
                </p>
                
                <div className="mt-6">
                  <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Feedback toast */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full z-50 ${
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
      </motion.div>
    </PageWrapper>
  )
}

export default Phase3

