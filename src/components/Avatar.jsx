import { motion } from 'framer-motion'
import { PLAYERS } from '../data/players'

// SVG Avatar component - minimalist bust illustrations
const Avatar = ({ playerId, size = 'md', showName = true, isActive = false, className = '' }) => {
  const player = PLAYERS[playerId]
  if (!player) return null

  const sizes = {
    sm: { width: 48, height: 56 },
    md: { width: 72, height: 84 },
    lg: { width: 96, height: 112 },
    xl: { width: 120, height: 140 }
  }

  const { width, height } = sizes[size]
  const { avatarColors } = player

  // Generate unique features based on player
  const hasGlasses = playerId === 'erika' || playerId === 'solotiana'
  const hasPonytail = playerId === 'safida'
  const hasLongHair = ['coralya', 'solotiana', 'mino'].includes(playerId)
  const hasShortHair = ['kevin', 'pierre'].includes(playerId)
  const hasRecedeingHairline = playerId === 'pierre'

  return (
    <motion.div
      className={`flex flex-col items-center ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <motion.div
        className={`relative ${isActive ? 'animate-pulse-slow' : ''}`}
        whileHover={{ scale: 1.05 }}
        style={{
          filter: isActive ? 'drop-shadow(0 0 12px rgba(212, 165, 116, 0.5))' : 'none'
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox="0 0 72 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background circle */}
          <circle
            cx="36"
            cy="32"
            r="28"
            fill="rgba(255,255,255,0.05)"
            stroke="rgba(212, 165, 116, 0.3)"
            strokeWidth="1"
          />
          
          {/* Shoulders/Shirt */}
          <ellipse
            cx="36"
            cy="78"
            rx="28"
            ry="18"
            fill={avatarColors.shirt}
          />
          
          {/* Neck */}
          <rect
            x="30"
            y="50"
            width="12"
            height="14"
            rx="4"
            fill={avatarColors.skin}
          />
          
          {/* Head */}
          <ellipse
            cx="36"
            cy="32"
            rx="18"
            ry="22"
            fill={avatarColors.skin}
          />
          
          {/* Hair - base */}
          {!hasRecedeingHairline && (
            <path
              d={hasLongHair 
                ? "M18 28 Q18 8 36 8 Q54 8 54 28 L54 45 Q54 55 48 58 L48 30 Q48 18 36 18 Q24 18 24 30 L24 58 Q18 55 18 45 Z"
                : hasShortHair
                ? "M20 28 Q20 12 36 12 Q52 12 52 28 L50 35 Q48 20 36 20 Q24 20 22 35 Z"
                : "M20 28 Q20 10 36 10 Q52 10 52 28 L52 42 Q50 22 36 22 Q22 22 20 42 Z"
              }
              fill={avatarColors.hair}
            />
          )}
          
          {/* Receding hairline for Pierre */}
          {hasRecedeingHairline && (
            <path
              d="M24 28 Q26 16 36 16 Q46 16 48 28 L46 32 Q44 22 36 22 Q28 22 26 32 Z"
              fill={avatarColors.hair}
            />
          )}
          
          {/* Ponytail for Safida */}
          {hasPonytail && (
            <ellipse
              cx="36"
              cy="6"
              rx="6"
              ry="8"
              fill={avatarColors.hair}
            />
          )}
          
          {/* Long hair sides */}
          {hasLongHair && (
            <>
              <path
                d="M18 38 Q14 45 16 58 Q18 62 22 60 L22 40 Z"
                fill={avatarColors.hair}
              />
              <path
                d="M54 38 Q58 45 56 58 Q54 62 50 60 L50 40 Z"
                fill={avatarColors.hair}
              />
            </>
          )}
          
          {/* Eyes */}
          <ellipse cx="29" cy="34" rx="3" ry="2.5" fill="#2D2D2D" />
          <ellipse cx="43" cy="34" rx="3" ry="2.5" fill="#2D2D2D" />
          
          {/* Eye highlights */}
          <circle cx="30" cy="33" r="1" fill="white" opacity="0.8" />
          <circle cx="44" cy="33" r="1" fill="white" opacity="0.8" />
          
          {/* Eyebrows */}
          <path d="M26 29 Q29 27 32 29" stroke="#3D3D3D" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M40 29 Q43 27 46 29" stroke="#3D3D3D" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          
          {/* Nose */}
          <path d="M36 36 L35 42 Q36 43 37 42" stroke={avatarColors.skin} strokeWidth="1.5" fill="none" opacity="0.5" />
          
          {/* Smile */}
          <path d="M32 46 Q36 50 40 46" stroke="#8B6F5C" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.6" />
          
          {/* Glasses */}
          {hasGlasses && (
            <>
              <rect x="23" y="30" width="10" height="8" rx="2" stroke={avatarColors.glasses} strokeWidth="1.5" fill="none" />
              <rect x="39" y="30" width="10" height="8" rx="2" stroke={avatarColors.glasses} strokeWidth="1.5" fill="none" />
              <path d="M33 33 L39 33" stroke={avatarColors.glasses} strokeWidth="1" />
              <path d="M23 33 L19 32" stroke={avatarColors.glasses} strokeWidth="1" />
              <path d="M49 33 L53 32" stroke={avatarColors.glasses} strokeWidth="1" />
            </>
          )}
        </svg>
      </motion.div>
      
      {showName && (
        <motion.span
          className="mt-2 font-display text-pearl/90 tracking-wide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontSize: size === 'sm' ? '0.75rem' : size === 'md' ? '0.875rem' : '1rem' }}
        >
          {player.name}
        </motion.span>
      )}
    </motion.div>
  )
}

export default Avatar

