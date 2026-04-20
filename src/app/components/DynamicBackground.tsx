import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface DynamicBackgroundProps {
  timeProgress: number; // 0-100 based on countdown
}

const backgrounds = [
  {
    url: 'https://images.unsplash.com/photo-1676278098422-337c24ded832?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwb2NlYW4lMjB3YXZlc3xlbnwxfHx8fDE3NjUyMDE5ODF8MA&ixlib=rb-4.1.0&q=80&w=1080',
    threshold: 0,
  },
  {
    url: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHN1bnNldHxlbnwxfHx8fDE3NjUyMDM3MDN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    threshold: 25,
  },
  {
    url: 'https://images.unsplash.com/photo-1439405326854-014607f694d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMGRhd258ZW58MXx8fHwxNzY1MjAzNzE4fDA&ixlib=rb-4.1.0&q=80&w=1080',
    threshold: 50,
  },
  {
    url: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHN0b3JtfGVufDF8fHx8MTc2NTIwMzcyN3ww&ixlib=rb-4.1.0&q=80&w=1080',
    threshold: 75,
  },
];

export function DynamicBackground({ timeProgress }: DynamicBackgroundProps) {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    // Find the appropriate background based on time progress
    for (let i = backgrounds.length - 1; i >= 0; i--) {
      if (timeProgress >= backgrounds[i].threshold) {
        setCurrentBgIndex(i);
        break;
      }
    }
  }, [timeProgress]);

  return (
    <div className="absolute inset-0">
      {backgrounds.map((bg, index) => (
        <motion.div
          key={bg.url}
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: currentBgIndex === index ? 1 : 0,
          }}
          transition={{ duration: 2 }}
          className="absolute inset-0"
          style={{ pointerEvents: 'none' }}
        >
          <img
            src={bg.url}
            alt="Ocean background"
            className="w-full h-full object-cover"
          />
        </motion.div>
      ))}
      <div className="absolute inset-0 bg-[#0A1C26]/60" />
    </div>
  );
}
