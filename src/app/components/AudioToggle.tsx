import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function AudioToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element with ocean waves sound
    // Using a royalty-free ocean sound URL (placeholder - you'll need to add real audio file)
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.15; // Very subtle

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {
        // Silently fail if autoplay is blocked
      });
      setIsPlaying(true);
    }
  };

  return (
    <motion.button
      onClick={toggleAudio}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50 flex items-center gap-2 bg-[#071317]/80 backdrop-blur-sm border border-[#3A5C73]/40 rounded-full px-3 py-2.5 md:px-4 md:py-3 transition-all duration-300 hover:bg-[#0A1C26]/90 hover:border-[#C5A46D]/60 shadow-lg"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <AnimatePresence mode="wait">
        {isPlaying ? (
          <motion.div
            key="playing"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Volume2 className="w-5 h-5 text-[#C5A46D]" />
          </motion.div>
        ) : (
          <motion.div
            key="muted"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <VolumeX className="w-5 h-5 text-[#3A5C73]" />
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-sm text-[#F4F2EE]/80 font-cormorant whitespace-nowrap overflow-hidden"
          >
            {isPlaying ? 'Silenciar olas' : 'Sonido del mar'}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}