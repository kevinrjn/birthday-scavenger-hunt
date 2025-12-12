import { motion } from 'framer-motion'

const PageWrapper = ({ children, className = '' }) => {
  return (
    <motion.div
      className={`min-h-screen min-h-dvh flex flex-col ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

export default PageWrapper

