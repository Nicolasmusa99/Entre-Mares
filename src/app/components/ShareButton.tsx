import { useState } from 'react';
import { motion } from 'motion/react';
import { Share2, Check } from 'lucide-react';

export function ShareButton() {
  const [isShared, setIsShared] = useState(
    localStorage.getItem('entreMares_shared') === 'true'
  );
  const [showCopied, setShowCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: 'Entre Mares - Ángeles Alonso Saavedra',
      text: 'El mar guarda secretos que pronto saldrán a la luz. Descubrí "Entre Mares", el nuevo libro de Ángeles Alonso Saavedra. Lanzamiento: 12 de marzo, 2026.',
      url: window.location.href,
    };

    // Try native share API first (mobile)
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        localStorage.setItem('entreMares_shared', 'true');
        setIsShared(true);
      } catch (err) {
        // User cancelled or error - silently ignore
      }
    } else {
      // Fallback: copy to clipboard (desktop)
      try {
        await navigator.clipboard.writeText(window.location.href);
        localStorage.setItem('entreMares_shared', 'true');
        setIsShared(true);
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2000);
      } catch (err) {
        // Failed to copy - silently ignore
      }
    }
  };

  return (
    <motion.button
      onClick={handleShare}
      className="fixed top-6 left-6 md:top-8 md:left-8 z-50 flex items-center gap-2 bg-[#071317]/80 backdrop-blur-sm border border-[#3A5C73]/40 rounded-full px-3 py-2.5 md:px-4 md:py-3 transition-all duration-300 hover:bg-[#0A1C26]/90 hover:border-[#C5A46D]/60 shadow-lg"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {isShared ? (
        <Check className="w-4 h-4 md:w-5 md:h-5 text-[#C5A46D]" />
      ) : (
        <Share2 className="w-4 h-4 md:w-5 md:h-5 text-[#3A5C73]" />
      )}
      <span className="text-sm text-[#F4F2EE] font-cormorant whitespace-nowrap">
        {showCopied ? '¡Copiado!' : isShared ? 'Compartido' : 'Compartir'}
      </span>
    </motion.button>
  );
}