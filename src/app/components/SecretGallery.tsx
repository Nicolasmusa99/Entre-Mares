import { motion, AnimatePresence } from 'motion/react';
import { Lock, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SecretGalleryProps {
  isUnlocked: boolean;
  images: {
    url: string;
    caption: string;
  }[];
  onUnlock?: () => void;
}

export function SecretGallery({ isUnlocked, images, onUnlock }: SecretGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setSubmitMessage('Por favor ingresá un email válido');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Enviar email al servidor
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/subscribe`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      // Usuario ya registrado
      if (data.alreadySubscribed) {
        setSubmitMessage('¡Galería desbloqueada! Ya estabas suscrito/a 🌊');
        setTimeout(() => {
          if (onUnlock) onUnlock();
          localStorage.setItem('entreMares_email', email);
          localStorage.setItem('entreMares_emailSent', 'true');
        }, 1000);
        return;
      }

      if (response.ok) {
        if (data.emailSent) {
          setSubmitMessage('¡Galería desbloqueada! Revisa tu email 📧');
        } else {
          setSubmitMessage('¡Galería desbloqueada! Email pendiente de envío');
        }
        
        setTimeout(() => {
          if (onUnlock) onUnlock();
          localStorage.setItem('entreMares_email', email);
          localStorage.setItem('entreMares_emailSent', data.emailSent ? 'true' : 'false');
        }, 1000);
      } else {
        setSubmitMessage(data.error || 'Hubo un error. Intentá de nuevo.');
      }
    } catch (error) {
      console.error('Error al suscribir:', error);
      setSubmitMessage('Error de conexión. Intentá de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextImage = () => {
    if (selectedImage === null) return;
    setSelectedImage((selectedImage + 1) % images.length);
  };

  const prevImage = () => {
    if (selectedImage === null) return;
    setSelectedImage((selectedImage - 1 + images.length) % images.length);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setSelectedImage(null);
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  };

  if (!isUnlocked) {
    return (
      <div className="relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 blur-xl opacity-40">
          {images.map((img, idx) => (
            <div key={idx} className="aspect-square bg-[#071317] rounded-lg" />
          ))}
        </div>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <div className="bg-[#071317]/90 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-[#3A5C73]/40 text-center max-w-md w-full">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Lock className="w-12 h-12 text-[#C5A46D] mx-auto mb-6" />
              <p className="text-lg md:text-xl text-[#F4F2EE] font-cormorant italic mb-6">
                Dejá tu mail para acceder.
              </p>
            </motion.div>
            
            <form onSubmit={handleEmailSubmit} className="mt-6 space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-[#0A1C26]/60 rounded-lg border border-[#3A5C73]/60 text-[#F4F2EE] placeholder-[#F4F2EE]/40 font-cormorant text-base focus:outline-none focus:border-[#C5A46D] focus:ring-2 focus:ring-[#C5A46D]/20 transition-all disabled:opacity-50"
              />
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-3 bg-[#C5A46D] rounded-lg text-[#071317] font-cormorant font-semibold text-lg hover:bg-[#3A5C73] hover:text-[#F4F2EE] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
              >
                {isSubmitting ? 'Desbloqueando...' : 'Acceder'}
              </motion.button>
              
              {submitMessage && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-sm mt-3 font-cormorant ${
                    submitMessage.includes('desbloqueada') || submitMessage.includes('éxito')
                      ? 'text-[#C5A46D]' 
                      : 'text-red-400'
                  }`}
                >
                  {submitMessage}
                </motion.p>
              )}
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
      >
        {images.map((img, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.15, duration: 0.6 }}
            className="group relative overflow-hidden rounded-lg border border-[#3A5C73]/40 cursor-pointer"
            onClick={() => setSelectedImage(idx)}
          >
            <div className="aspect-square">
              <img
                src={img.url}
                alt={img.caption}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071317] via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                <p className="text-sm md:text-base text-[#F4F2EE] font-cormorant italic">
                  {img.caption}
                </p>
              </div>
              {/* Indicador de "click para ver" */}
              <div className="absolute inset-0 bg-[#C5A46D]/0 group-hover:bg-[#C5A46D]/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="bg-[#071317]/90 px-4 py-2 rounded-full border border-[#C5A46D]">
                  <span className="text-xs text-[#C5A46D] font-cormorant">Ver</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-[#071317]/98 backdrop-blur-lg flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
            onKeyDown={handleKeyPress}
            tabIndex={0}
          >
            {/* Botón cerrar */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-2 bg-[#071317]/80 rounded-full hover:bg-[#C5A46D] hover:text-[#071317] transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Botón anterior */}
            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 md:left-8 p-3 bg-[#071317]/80 rounded-full hover:bg-[#C5A46D] hover:text-[#071317] transition-colors z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Botón siguiente */}
            {images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 md:right-8 p-3 bg-[#071317]/80 rounded-full hover:bg-[#C5A46D] hover:text-[#071317] transition-colors z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Imagen y caption */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-5xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={images[selectedImage].url}
                alt={images[selectedImage].caption}
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg shadow-2xl"
              />
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center text-lg md:text-xl text-[#F4F2EE] font-cormorant italic mt-6"
              >
                {images[selectedImage].caption}
              </motion.p>
              {images.length > 1 && (
                <p className="text-center text-sm text-[#F4F2EE]/50 font-cormorant mt-2">
                  {selectedImage + 1} de {images.length}
                </p>
              )}
            </motion.div>

            <p className="absolute bottom-4 text-xs text-[#F4F2EE]/40 font-cormorant">
              ESC para cerrar · ← → para navegar
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}