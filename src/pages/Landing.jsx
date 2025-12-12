import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../contexts/GameContext'
import PageWrapper from '../components/PageWrapper'

const Landing = () => {
  const navigate = useNavigate()
  const { loginWithName, currentPlayer, error, setError } = useGame()
  
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)
  const [pressProgress, setPressProgress] = useState(0)
  const [manualMode, setManualMode] = useState(false)
  const [manualName, setManualName] = useState('')
  
  const pressTimer = useRef(null)
  const recognition = useRef(null)

  // Redirect if already logged in
  useEffect(() => {
    if (currentPlayer) {
      navigate('/lobby')
    }
  }, [currentPlayer, navigate])

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognition.current = new SpeechRecognition()
      recognition.current.lang = 'fr-FR'
      recognition.current.continuous = false
      recognition.current.interimResults = false

      recognition.current.onresult = (event) => {
        const result = event.results[0][0].transcript
        setTranscript(result)
        setShowConfirm(true)
        setIsRecording(false)
        setIsProcessing(false)
      }

      recognition.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsRecording(false)
        setIsProcessing(false)
        if (event.error === 'not-allowed') {
          setManualMode(true)
        }
      }

      recognition.current.onend = () => {
        setIsRecording(false)
      }
    } else {
      setManualMode(true)
    }

    return () => {
      if (recognition.current) {
        recognition.current.abort()
      }
    }
  }, [])

  // Handle press and hold
  const handlePressStart = useCallback(() => {
    setPressProgress(0)
    let progress = 0
    
    pressTimer.current = setInterval(() => {
      progress += 2
      setPressProgress(progress)
      
      if (progress >= 100) {
        clearInterval(pressTimer.current)
        setIsRecording(true)
        setIsProcessing(true)
        
        if (recognition.current) {
          try {
            recognition.current.start()
          } catch (e) {
            console.error('Failed to start recognition:', e)
            setManualMode(true)
            setIsProcessing(false)
          }
        }
      }
    }, 30)
  }, [])

  const handlePressEnd = useCallback(() => {
    if (pressTimer.current) {
      clearInterval(pressTimer.current)
      pressTimer.current = null
    }
    
    if (pressProgress < 100) {
      setPressProgress(0)
    }
  }, [pressProgress])

  // Confirm name
  const handleConfirm = async () => {
    setIsProcessing(true)
    try {
      await loginWithName(transcript)
      navigate('/lobby')
    } catch (err) {
      setShowConfirm(false)
      setTranscript('')
    } finally {
      setIsProcessing(false)
    }
  }

  // Retry recording
  const handleRetry = () => {
    setTranscript('')
    setShowConfirm(false)
    setError(null)
  }

  // Manual submit
  const handleManualSubmit = async (e) => {
    e.preventDefault()
    if (!manualName.trim()) return
    
    setIsProcessing(true)
    try {
      await loginWithName(manualName)
      navigate('/lobby')
    } catch (err) {
      // Error handled in context
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <PageWrapper className="items-center justify-center p-6">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-twilight/20 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 max-w-md w-full text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* Title */}
        <motion.h1
          className="font-display text-4xl md:text-5xl text-pearl mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          La Chasse au Trésor
        </motion.h1>
        
        <motion.p
          className="font-body text-gold/80 text-lg mb-12 italic"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Les Artisans du Cadeau
        </motion.p>

        <AnimatePresence mode="wait">
          {/* Error message */}
          {error && (
            <motion.div
              className="mb-6 p-4 glass rounded-lg border border-fire-500/30 text-fire-400"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              {error}
            </motion.div>
          )}

          {/* Confirmation screen */}
          {showConfirm && !error ? (
            <motion.div
              key="confirm"
              className="glass rounded-2xl p-8"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <p className="font-body text-pearl/70 mb-2">J'ai entendu :</p>
              <p className="font-display text-3xl text-gold mb-8">« {transcript} »</p>
              
              <div className="flex gap-4">
                <button
                  onClick={handleRetry}
                  className="btn btn-ghost flex-1"
                  disabled={isProcessing}
                >
                  Réessayer
                </button>
                <button
                  onClick={handleConfirm}
                  className="btn btn-primary flex-1"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center">
                      <span className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin mr-2" />
                      ...
                    </span>
                  ) : (
                    "C'est moi !"
                  )}
                </button>
              </div>
            </motion.div>
          ) : manualMode ? (
            /* Manual name entry */
            <motion.form
              key="manual"
              className="glass rounded-2xl p-8"
              onSubmit={handleManualSubmit}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <p className="font-body text-pearl/70 mb-6">
                Entre ton prénom
              </p>
              
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Prénom..."
                className="w-full mb-6 text-center font-display text-xl"
                autoFocus
              />
              
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isProcessing || !manualName.trim()}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center">
                    <span className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin mr-2" />
                    ...
                  </span>
                ) : (
                  'Confirmer'
                )}
              </button>
              
              {!manualMode && (
                <button
                  type="button"
                  onClick={() => setManualMode(false)}
                  className="mt-4 text-pearl/50 text-sm hover:text-pearl/70 transition-colors"
                >
                  Utiliser la voix
                </button>
              )}
            </motion.form>
          ) : (
            /* Voice recording button */
            <motion.div
              key="record"
              className="flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <p className="font-body text-pearl/70 mb-8 leading-relaxed">
                Appuie et maintiens le bouton<br />
                pour dire ton prénom
              </p>
              
              {/* Press and hold button */}
              <motion.button
                className="relative w-40 h-40 rounded-full glass border-2 border-gold/30 flex items-center justify-center overflow-hidden"
                onMouseDown={handlePressStart}
                onMouseUp={handlePressEnd}
                onMouseLeave={handlePressEnd}
                onTouchStart={handlePressStart}
                onTouchEnd={handlePressEnd}
                whileTap={{ scale: 0.95 }}
                disabled={isProcessing}
              >
                {/* Progress fill */}
                <motion.div
                  className="absolute inset-0 bg-gold/20"
                  style={{
                    clipPath: `circle(${pressProgress}% at 50% 50%)`
                  }}
                />
                
                {/* Icon / Text */}
                <div className="relative z-10 flex flex-col items-center">
                  {isRecording ? (
                    <motion.div
                      className="w-8 h-8 bg-fire-500 rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    />
                  ) : isProcessing ? (
                    <div className="w-8 h-8 border-3 border-gold border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <svg className="w-12 h-12 text-gold mb-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                      </svg>
                      <span className="text-gold/70 text-xs">Maintenir</span>
                    </>
                  )}
                </div>
              </motion.button>
              
              {/* Manual mode toggle */}
              <button
                onClick={() => setManualMode(true)}
                className="mt-8 text-pearl/40 text-sm hover:text-pearl/60 transition-colors"
              >
                Entrer mon prénom manuellement
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </PageWrapper>
  )
}

export default Landing

