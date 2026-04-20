import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface RevealingPhraseProps {
  fullPhrase: string;
  revealPercentage: number; // 0-100
}

export function RevealingPhrase({ fullPhrase, revealPercentage }: RevealingPhraseProps) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    // Siempre mostrar la frase completa, el reveal percentage solo afecta opacidad
    setDisplayText(fullPhrase);
  }, [fullPhrase, revealPercentage]);

  return (
    <motion.div
      key={displayText}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-cormorant italic leading-relaxed tracking-wide px-4 max-w-5xl mx-auto text-center"
      style={{
        textShadow: '2px 2px 8px rgba(0, 0, 0, 0.8), 0 0 20px rgba(10, 28, 38, 0.9)',
        wordBreak: 'normal',
        overflowWrap: 'break-word',
      }}
    >
      <span className="text-[#F4F2EE]">
        {displayText}
      </span>
    </motion.div>
  );
}