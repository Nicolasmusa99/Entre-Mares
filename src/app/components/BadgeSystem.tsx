import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Compass, Lock, Share2 } from 'lucide-react';

interface Badge {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  unlockedAt?: Date;
}

export function BadgeSystem({ galleryUnlocked }: { galleryUnlocked: boolean }) {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [showToast, setShowToast] = useState<Badge | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const visitDate = localStorage.getItem('entreMares_firstVisit');
    const currentDate = new Date();
    const isEarlyExplorer = visitDate 
      ? new Date(visitDate) < new Date('2026-02-12') 
      : true;

    if (!visitDate) {
      localStorage.setItem('entreMares_firstVisit', currentDate.toISOString());
    }

    const initialBadges: Badge[] = [
      {
        id: 'early_explorer',
        title: 'Explorador Temprano',
        description: 'Descubriste Entre Mares antes del lanzamiento',
        icon: <Compass className="w-6 h-6" />,
        unlocked: isEarlyExplorer,
        unlockedAt: isEarlyExplorer ? new Date(visitDate || currentDate) : undefined,
      },
      {
        id: 'secret_keeper',
        title: 'Guardián de Secretos',
        description: 'Desbloqueaste la galería secreta',
        icon: <Lock className="w-6 h-6" />,
        unlocked: galleryUnlocked,
        unlockedAt: galleryUnlocked ? new Date() : undefined,
      },
      {
        id: 'messenger',
        title: 'Mensajero del Mar',
        description: 'Compartiste Entre Mares con el mundo',
        icon: <Share2 className="w-6 h-6" />,
        unlocked: localStorage.getItem('entreMares_shared') === 'true',
      },
    ];

    setBadges(initialBadges);

    // Show toast for newly unlocked badges
    const previousUnlocked = JSON.parse(localStorage.getItem('entreMares_unlockedBadges') || '[]');
    const newlyUnlocked = initialBadges.find(
      badge => badge.unlocked && !previousUnlocked.includes(badge.id)
    );

    if (newlyUnlocked) {
      setShowToast(newlyUnlocked);
      setTimeout(() => setShowToast(null), 4000);
      localStorage.setItem(
        'entreMares_unlockedBadges',
        JSON.stringify(initialBadges.filter(b => b.unlocked).map(b => b.id))
      );
    }
  }, [galleryUnlocked]);

  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <>
      {/* Badge Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed top-6 right-6 md:top-8 md:right-8 z-50 flex items-center gap-2 bg-[#071317]/80 backdrop-blur-sm border border-[#3A5C73]/40 rounded-full px-3 py-2.5 md:px-4 md:py-3 transition-all duration-300 hover:bg-[#0A1C26]/90 hover:border-[#C5A46D]/60 shadow-lg"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Award className="w-4 h-4 md:w-5 md:h-5 text-[#C5A46D]" />
        <span className="text-sm text-[#F4F2EE] font-cormorant">
          {unlockedCount}/{badges.length}
        </span>
      </motion.button>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="fixed top-20 right-6 z-50 bg-[#0A1C26]/95 backdrop-blur-md border border-[#C5A46D]/60 rounded-lg p-4 max-w-sm shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="text-[#C5A46D]">{showToast.icon}</div>
              <div>
                <h4 className="text-[#F4F2EE] font-cormorant mb-1">
                  ¡Logro desbloqueado!
                </h4>
                <p className="text-sm text-[#F4F2EE]/90 font-cormorant">
                  {showToast.title}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#071317]/90 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0A1C26] border border-[#3A5C73]/40 rounded-2xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            >
              <h2 className="text-3xl text-[#F4F2EE] font-cormorant mb-6">
                Tus Logros
              </h2>
              
              <div className="grid gap-4">
                {badges.map((badge) => (
                  <motion.div
                    key={badge.id}
                    className={`p-4 rounded-lg border transition-all ${
                      badge.unlocked
                        ? 'bg-[#C5A46D]/10 border-[#C5A46D]/40'
                        : 'bg-[#071317]/40 border-[#3A5C73]/20 opacity-50'
                    }`}
                    whileHover={badge.unlocked ? { scale: 1.02 } : {}}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`${badge.unlocked ? 'text-[#C5A46D]' : 'text-[#3A5C73]'}`}>
                        {badge.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg text-[#F4F2EE] font-cormorant mb-1">
                          {badge.title}
                        </h3>
                        <p className="text-sm text-[#F4F2EE]/70 font-cormorant">
                          {badge.description}
                        </p>
                        {badge.unlocked && badge.unlockedAt && (
                          <p className="text-xs text-[#C5A46D]/60 font-cormorant mt-2">
                            Desbloqueado el {badge.unlockedAt.toLocaleDateString('es-AR')}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="mt-6 w-full px-6 py-3 bg-[#3A5C73] text-[#F4F2EE] rounded-lg hover:bg-[#C5A46D] hover:text-[#071317] transition-all font-cormorant"
              >
                Cerrar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}