import { motion } from 'motion/react';

export function FogOverlay() {
  return (
    <div className="fixed inset-0 pointer-events-none z-5 overflow-hidden">
      {/* Multiple fog layers for depth */}
      <motion.div
        className="absolute inset-0 opacity-20"
        style={{
          background: 'radial-gradient(ellipse at 20% 50%, rgba(58, 92, 115, 0.3) 0%, transparent 50%)',
        }}
        animate={{
          x: [0, 100, 0],
          y: [0, -50, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      <motion.div
        className="absolute inset-0 opacity-15"
        style={{
          background: 'radial-gradient(ellipse at 80% 30%, rgba(10, 28, 38, 0.4) 0%, transparent 60%)',
        }}
        animate={{
          x: [0, -150, 0],
          y: [0, 80, 0],
        }}
        transition={{
          duration: 40,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      <motion.div
        className="absolute inset-0 opacity-10"
        style={{
          background: 'radial-gradient(ellipse at 50% 80%, rgba(58, 92, 115, 0.25) 0%, transparent 70%)',
        }}
        animate={{
          x: [0, 80, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 35,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
}
