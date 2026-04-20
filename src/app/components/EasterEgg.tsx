import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Waves } from 'lucide-react';

export function EasterEgg() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const handleClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 3 && !isRevealed) {
      setIsRevealed(true);
      localStorage.setItem('entreMares_easterEgg', 'true');
      setTimeout(() => setIsRevealed(false), 8000);
    }
  };

  return (
    <>
      {/* Hidden trigger - subtle wave icon */}
      <button
        onClick={handleClick}
        className="fixed bottom-6 left-6 md:bottom-8 md:left-8 z-40 opacity-20 hover:opacity-60 transition-opacity p-2"
        aria-label="Easter egg"
      >
        <Waves className="w-4 h-4 text-[#3A5C73]" />
      </button>

      {/* Revealed secret message */}
      <AnimatePresence>
        {isRevealed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#071317]/95 backdrop-blur-md"
            onClick={() => setIsRevealed(false)}
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="max-w-2xl text-center"
            >
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Waves className="w-16 h-16 text-[#C5A46D] mx-auto mb-6" />
              </motion.div>

              <h3 className="text-3xl md:text-5xl font-cormorant text-[#F4F2EE] mb-6">
                Has encontrado algo que el mar escondía
              </h3>

              <p className="text-lg md:text-2xl font-cormorant italic text-[#C5A46D]/90 mb-8 leading-relaxed">
                "En las profundidades, donde la luz no llega,
                <br />
                hay secretos que solo los valientes descubren.
                <br />
                Vos sos uno de ellos."
              </p>

              <p className="text-sm text-[#F4F2EE]/60 font-cormorant">
                — Ángeles Alonso Saavedra
              </p>

              <motion.div
                className="mt-8 inline-block px-6 py-2 bg-[#C5A46D]/20 border border-[#C5A46D]/40 rounded-full"
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(197, 164, 109, 0.2)',
                    '0 0 40px rgba(197, 164, 109, 0.4)',
                    '0 0 20px rgba(197, 164, 109, 0.2)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <span className="text-sm text-[#C5A46D] font-cormorant">
                  ✨ Explorador de Secretos ✨
                </span>
              </motion.div>

              <p className="text-xs text-[#F4F2EE]/40 font-cormorant mt-6">
                Click para cerrar
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}