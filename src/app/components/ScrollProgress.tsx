import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export function ScrollProgress() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight - windowHeight;
      const scrolled = window.scrollY;
      const progress = (scrolled / documentHeight) * 100;
      setScrollProgress(Math.min(progress, 100));
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-1 bg-[#071317]/50">
      <motion.div
        className="h-full bg-gradient-to-r from-[#C5A46D] via-[#3A5C73] to-[#C5A46D]"
        style={{
          width: `${scrollProgress}%`,
        }}
        initial={{ width: 0 }}
      />
    </div>
  );
}
