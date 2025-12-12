import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useGame } from './contexts/GameContext'
import { AnimatePresence } from 'framer-motion'

// Pages
import Landing from './pages/Landing'
import Lobby from './pages/Lobby'
import Ceremony from './pages/Ceremony'
import Phase1Fire from './pages/phase1/Phase1Fire'
import Phase1Air from './pages/phase1/Phase1Air'
import Phase1Water from './pages/phase1/Phase1Water'
import Phase1Earth from './pages/phase1/Phase1Earth'
import Phase2 from './pages/Phase2'
import Phase2QR from './pages/Phase2QR'
import Phase3 from './pages/Phase3'
import FinalReveal from './pages/FinalReveal'

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { currentPlayer, isLoading } = useGame()
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  
  if (!currentPlayer) {
    return <Navigate to="/" replace />
  }
  
  return children
}

function App() {
  return (
    <BrowserRouter>
      <div className="ambient-bg" />
      <AnimatePresence mode="wait">
        <Routes>
          {/* Entry */}
          <Route path="/" element={<Landing />} />
          
          {/* Lobby */}
          <Route path="/lobby" element={
            <ProtectedRoute>
              <Lobby />
            </ProtectedRoute>
          } />
          
          {/* Opening Ceremony */}
          <Route path="/ceremony" element={
            <ProtectedRoute>
              <Ceremony />
            </ProtectedRoute>
          } />
          
          {/* Phase 1 - Element challenges */}
          <Route path="/phase-1/fire" element={
            <ProtectedRoute>
              <Phase1Fire />
            </ProtectedRoute>
          } />
          <Route path="/phase-1/air" element={
            <ProtectedRoute>
              <Phase1Air />
            </ProtectedRoute>
          } />
          <Route path="/phase-1/water" element={
            <ProtectedRoute>
              <Phase1Water />
            </ProtectedRoute>
          } />
          <Route path="/phase-1/earth" element={
            <ProtectedRoute>
              <Phase1Earth />
            </ProtectedRoute>
          } />
          
          {/* Phase 2 - QR Entry points */}
          <Route path="/phase-2/:element" element={
            <ProtectedRoute>
              <Phase2QR />
            </ProtectedRoute>
          } />
          
          {/* Phase 2 - Cross-team collaboration */}
          <Route path="/phase-2/:element/play" element={
            <ProtectedRoute>
              <Phase2 />
            </ProtectedRoute>
          } />
          
          {/* Phase 3 - Constellation */}
          <Route path="/phase-3" element={
            <ProtectedRoute>
              <Phase3 />
            </ProtectedRoute>
          } />
          
          {/* Final Reveal */}
          <Route path="/final" element={
            <ProtectedRoute>
              <FinalReveal />
            </ProtectedRoute>
          } />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  )
}

export default App

