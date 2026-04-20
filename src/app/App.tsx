import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { DynamicBackground } from './components/DynamicBackground';
import { SecretGallery } from './components/SecretGallery';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomCursor } from './components/CustomCursor';
import { MysteryQuestion } from './components/MysteryQuestion';
import { FloatingParticles } from './components/FloatingParticles';
import { FogOverlay } from './components/FogOverlay';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollIndicator } from './components/ScrollIndicator';
import { AudioToggle } from './components/AudioToggle';
import { BadgeSystem } from './components/BadgeSystem';
import { EasterEgg } from './components/EasterEgg';
import { ShareButton } from './components/ShareButton';
import { RotatingPhrase } from './components/RotatingPhrase';
import { AdminPanel } from './components/AdminPanel';

// Import gallery images
import veleroImg from 'figma:asset/8e903d69b9db9efd60ee47bb5b99275518991e30.png';
import faroImg from 'figma:asset/f2b03efdc56f82f675c64450d85ad48540dfdb30.png';
import pulseraImg from 'figma:asset/ea0e3a220f8f3551cefa901de075afb97cf33f06.png';
import perroImg from 'figma:asset/fcc71d03293f1dfa9db4b32459fbd94e235f8b33.png';

export default function App() {
  const [isGalleryUnlocked, setIsGalleryUnlocked] = useState(true); // Ya desbloqueado por defecto
  const [isLoading, setIsLoading] = useState(true);

  // Preguntas que rotan
  const mysteryQuestions = [
    "¿Qué esconde el océano?",
    "¿Qué secreto lleva la marea?",
    "¿Por qué vuelve al faro?",
    "¿Quién era realmente Lucía?",
  ];

  const galleryImages = [
    {
      url: pulseraImg,
      caption: 'Un recuerdo turquesa',
    },
    {
      url: veleroImg,
      caption: 'Lucía',
    },
    {
      url: faroImg,
      caption: 'Luces de ámbar',
    },
    {
      url: perroImg,
      caption: 'El mar recuerda lo que olvidamos',
    },
  ];

  // Secret admin trigger
  const [titleClicks, setTitleClicks] = useState(0);

  const handleTitleClick = () => {
    const newCount = titleClicks + 1;
    setTitleClicks(newCount);
    if (newCount === 5) {
      const url = new URL(window.location.href);
      url.searchParams.set('admin', 'true');
      window.history.pushState({}, '', url.toString());
      // Dispatch event for AdminPanel to catch
      window.dispatchEvent(new Event('popstate'));
      setTitleClicks(0);
    }
  };

  return (
    <>
      {/* Loading Screen */}
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      
      {!isLoading && (
        <>
          {/* Admin Panel (Hidden) */}
          <AdminPanel />

          {/* Global Effects */}
          <CustomCursor />
          <FloatingParticles />
          <FogOverlay />
          <ScrollProgress />
          <AudioToggle />
          <ShareButton />
          <BadgeSystem galleryUnlocked={isGalleryUnlocked} />
          <EasterEgg />

          <div className="min-h-screen bg-[#0A1C26] text-[#F4F2EE] overflow-x-hidden">
            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-20 md:py-0 overflow-hidden">
              {/* Dynamic Background */}
              <div className="absolute inset-0">
                <DynamicBackground />
              </div>

              {/* Content */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
                className="relative z-10 text-center max-w-4xl mx-auto w-full"
              >
                <motion.h1
                  onClick={handleTitleClick}
                  className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-cormorant tracking-slight mb-4 md:mb-6 px-4 cursor-pointer select-none"
                  animate={{
                    textShadow: [
                      '0 0 20px rgba(197, 164, 109, 0.2)',
                      '0 0 30px rgba(197, 164, 109, 0.4)',
                      '0 0 20px rgba(197, 164, 109, 0.2)',
                    ],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  ENTRE MARES
                </motion.h1>
                
                <p className="text-lg sm:text-xl md:text-2xl font-cormorant italic text-[#F4F2EE]/90 mb-3 md:mb-4 px-4">
                  Ya disponible
                </p>
                
                <p className="text-sm md:text-base text-[#C5A46D]/80 mb-8 md:mb-12 font-cormorant px-4">
                  Una historia que salió a la superficie
                </p>

                {/* Revealing phrase */}
                <div className="mb-8 md:mb-12 px-4">
                  <p className="text-xl md:text-2xl font-cormorant italic text-[#F4F2EE]/90 leading-relaxed max-w-3xl mx-auto">
                    A veces sanar no significa amarte incondicionalmente, sino aceptar que transitás el mundo hecho pedazos y aun así no detenés tu andar.
                  </p>
                </div>

                {/* Mystery questions rotating below */}
                <div className="mb-8 md:mb-12 px-4">
                  <MysteryQuestion questions={mysteryQuestions} intervalSeconds={8} />
                </div>

                <motion.a
                  href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-6 sm:px-8 md:px-12 py-3 sm:py-4 md:py-5 bg-[#C5A46D] text-[#071317] font-cormorant rounded-lg hover:bg-[#3A5C73] hover:text-[#F4F2EE] transition-all duration-300 text-base sm:text-lg md:text-xl relative overflow-hidden group mx-4 mb-20 md:mb-24"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="relative z-10">Conseguir el libro</span>
                  {/* Ripple effect on hover */}
                  <motion.div
                    className="absolute inset-0 bg-[#3A5C73]"
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  />
                </motion.a>
              </motion.div>

              <ScrollIndicator />
            </section>

            {/* Una señal en el agua */}
            <section className="relative py-24 md:py-32 px-4 bg-[#071317] overflow-hidden">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative z-10 max-w-3xl mx-auto text-center"
              >
                <p className="text-2xl md:text-4xl font-cormorant italic leading-relaxed text-[#F4F2EE]/95">
                  A veces sanar no significa amarte incondicionalmente, sino aceptar que transitás el mundo hecho pedazos y aun así no detenés tu andar.
                </p>
              </motion.div>
            </section>

            {/* Frase rotativa misteriosa */}
            <section className="py-24 md:py-32 px-4 bg-[#0A1C26]">
              <RotatingPhrase />
            </section>

            {/* Galería */}
            <section className="py-24 md:py-32 px-4 bg-[#071317]">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="max-w-7xl mx-auto"
              >
                <h2 className="text-4xl md:text-5xl font-cormorant tracking-slight text-center mb-12">
                  Galería
                </h2>
                
                <SecretGallery 
                  isUnlocked={isGalleryUnlocked} 
                  images={galleryImages}
                />
              </motion.div>
            </section>

            {/* Sección poética - Para quién es este libro */}
            <section className="relative py-32 md:py-40 px-4 bg-[#0A1C26] overflow-hidden">
              {/* Decoración de fondo */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-[#C5A46D]/30 to-transparent rounded-full blur-3xl" />
              </div>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="relative z-10 max-w-3xl mx-auto text-center"
              >
                <motion.p 
                  className="text-2xl md:text-4xl lg:text-5xl font-cormorant italic leading-relaxed text-[#F4F2EE] mb-8"
                  animate={{
                    opacity: [0.9, 1, 0.9],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  Este libro es para vos si alguna vez sentiste que el mundo iba demasiado rápido para tu forma de sentir.
                </motion.p>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="mt-12 pt-8 border-t border-[#3A5C73]/30"
                >
                  <p className="text-base md:text-lg text-[#C5A46D]/80 font-cormorant">
                    — Ángeles Alonso Saavedra
                  </p>
                </motion.div>
              </motion.div>
            </section>

            {/* Autora */}
            <section className="py-24 md:py-32 px-4 bg-[#071317] border-t border-[#3A5C73]/30">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="max-w-2xl mx-auto text-center"
              >
                <h2 className="text-3xl md:text-4xl font-cormorant tracking-slight mb-4">
                  Angeles Alonso Saavedra
                </h2>
                <p className="text-lg md:text-xl text-[#F4F2EE]/80 font-cormorant mb-12">
                  Autora argentina. Entre mares, entre silencios, entre verdades.
                </p>
                
                {/* CTA para comprar */}
                <motion.a
                  href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-8 md:px-12 py-4 md:py-5 bg-[#C5A46D] text-[#071317] font-cormorant rounded-lg hover:bg-[#3A5C73] hover:text-[#F4F2EE] transition-all duration-300 text-lg md:text-xl relative overflow-hidden group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="relative z-10">Conseguir el libro ahora</span>
                  <motion.div
                    className="absolute inset-0 bg-[#3A5C73]"
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  />
                </motion.a>
              </motion.div>
            </section>

            {/* Footer */}
            <footer className="py-16 px-4 bg-[#0A1C26] border-t border-[#3A5C73]/30">
              <div className="max-w-4xl mx-auto text-center space-y-2">
                <p className="text-2xl md:text-3xl font-cormorant tracking-slight text-[#C5A46D]">
                  ENTRE MARES — 2026
                </p>
                <p className="text-base md:text-lg text-[#F4F2EE]/70 font-cormorant italic">
                  Ya disponible
                </p>
                <div className="pt-4">
                  <a 
                    href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA==" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block text-[#C5A46D] hover:text-[#F4F2EE] transition-colors duration-300 font-cormorant text-lg italic"
                  >
                    @thisisangeles
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </>
      )}
    </>
  );
}