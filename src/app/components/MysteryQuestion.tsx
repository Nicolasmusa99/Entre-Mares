import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface MysteryQuestionProps {
  questions: string[];
  intervalSeconds?: number;
}

export function MysteryQuestion({ questions, intervalSeconds = 10 }: MysteryQuestionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (questions.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % questions.length);
    }, intervalSeconds * 1000);

    return () => clearInterval(interval);
  }, [questions.length, intervalSeconds]);

  if (questions.length === 0) {
    return null;
  }

  return (
    <div className="relative min-h-[100px] md:min-h-[120px] flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6 }}
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-cormorant italic text-center px-4 tracking-wide max-w-3xl mx-auto break-words"
          style={{
            textShadow: '2px 2px 12px rgba(0, 0, 0, 0.9), 0 0 30px rgba(10, 28, 38, 1), 0 0 40px rgba(0, 0, 0, 0.8)',
          }}
        >
          <span className="text-[#C5A46D]">
            {questions[currentIndex]}
          </span>
        </motion.p>
      </AnimatePresence>
    </div>
  );
}