import { motion } from 'framer-motion'
import { ELEMENTS } from '../data/phases'

const ElementBadge = ({ element, size = 'md', showLabel = true }) => {
  const config = ELEMENTS[element]
  if (!config) return null

  const sizes = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-14 h-14 text-2xl',
    lg: 'w-20 h-20 text-4xl',
    xl: 'w-28 h-28 text-5xl'
  }

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
    >
      <div
        className={`${sizes[size]} ${config.bgClass} rounded-full flex items-center justify-center shadow-lg`}
        style={{
          boxShadow: `0 0 30px rgba(var(--${element}-rgb, 212, 165, 116), 0.3)`
        }}
      >
        <span className="drop-shadow-lg">{config.icon}</span>
      </div>
      {showLabel && (
        <motion.span
          className={`mt-2 font-display font-medium ${config.textClass}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {config.name}
        </motion.span>
      )}
    </motion.div>
  )
}

export default ElementBadge

