import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface PhrasePair {
  question: string;
  answer: string;
}

const phrasePairs: PhrasePair[] = [
  {
    question: 'Nadie llega roto al mundo,',
    answer: 'pero hay almas que se van de él hechas pedazos.',
  },
  {
    question: 'A veces sanar no significa amarte incondicionalmente,',
    answer: 'sino aceptar que transitás el mundo hecho pedazos y aun así no detenés tu andar.',
  },
];

export function RotatingPhrase() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [touchTimeout, setTouchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Calcular qué frase mostrar basándose en la fecha
  const getCurrentPhraseIndex = () => {
    const startDate = new Date('2024-12-30'); // Fecha de referencia (hoy)
    const today = new Date();
    const daysPassed = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const cycleNumber = Math.floor(daysPassed / 10); // Cambia cada 10 días
    return cycleNumber % phrasePairs.length;
  };

  const currentPhraseIndex = getCurrentPhraseIndex();
  const currentPhrase = phrasePairs[currentPhraseIndex];

  const handleTouchStart = () => {
    const timeout = setTimeout(() => {
      setIsRevealed(true);
    }, 300);
    setTouchTimeout(timeout);
  };

  const handleTouchEnd = () => {
    if (touchTimeout) {
      clearTimeout(touchTimeout);
    }
    setTimeout(() => setIsRevealed(false), 3000); // Auto-hide después de 3s en mobile
  };

  // Auto-reveal después de 5 segundos en desktop
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsRevealed(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, [currentPhraseIndex]);

  return (
    <motion.div
      className="relative w-full max-w-4xl mx-auto px-4"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <div
        className="relative overflow-hidden rounded-lg border border-[#3A5C73]/40 bg-[#071317] group cursor-pointer backdrop-blur-sm"
        onMouseEnter={() => setIsRevealed(true)}
        onMouseLeave={() => setIsRevealed(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <motion.div
          className="min-h-[300px] md:min-h-[400px] flex flex-col items-center justify-center p-8 md:p-12 relative"
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.3 }}
        >
          {/* Efecto de ondas de fondo */}
          <motion.div
            className="absolute inset-0 opacity-10"
            style={{
              background: 'radial-gradient(circle at center, rgba(197, 164, 109, 0.2) 0%, transparent 70%)',
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Pregunta principal */}
          <motion.div
            className="relative z-10 text-center mb-8"
            animate={{
              y: isRevealed ? -20 : 0,
              opacity: isRevealed ? 0.6 : 1,
            }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-2xl md:text-4xl lg:text-5xl font-cormorant italic leading-relaxed text-[#F4F2EE]">
              {currentPhrase.question}
            </p>
          </motion.div>

          {/* Respuesta revelada */}
          <motion.div
            className="relative z-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: isRevealed ? 1 : 0,
              y: isRevealed ? 0 : 20,
            }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="h-[2px] w-20 bg-[#C5A46D] mx-auto mb-6" />
            <p className="text-xl md:text-3xl font-cormorant text-[#C5A46D] leading-relaxed">
              {currentPhrase.answer}
            </p>
          </motion.div>

          {/* Indicador de interacción (solo visible cuando no está revelado) */}
          {!isRevealed && (
            <motion.div
              className="absolute bottom-6 left-1/2 transform -translate-x-1/2"
              animate={{
                opacity: [0.4, 0.8, 0.4],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <p className="text-sm text-[#F4F2EE]/50 font-cormorant">
                <span className="hidden md:inline">Hover para revelar</span>
                <span className="md:hidden">Mantén presionado para revelar</span>
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}