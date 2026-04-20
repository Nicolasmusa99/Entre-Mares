import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Check } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface PreOrderWaitlistProps {
  isVisible: boolean;
  userEmail?: string; // Email del usuario que se suscribió
}

export function PreOrderWaitlist({ isVisible, userEmail }: PreOrderWaitlistProps) {
  const [isJoined, setIsJoined] = useState(false);
  const [waitlistCount, setWaitlistCount] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if already joined
    const joined = localStorage.getItem('entreMares_preorder') === 'true';
    setIsJoined(joined);
  }, []);

  if (!isVisible) return null;

  const handleJoin = async () => {
    if (!userEmail) {
      setError('No se encontró tu email. Por favor, intenta suscribirte de nuevo.');
      return;
    }

    setShowAnimation(true);
    setError(null);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/join-waitlist`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: userEmail }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setIsJoined(true);
        setWaitlistCount(data.waitlistCount || 0);
        localStorage.setItem('entreMares_preorder', 'true');
        console.log('✅ [WAITLIST] Te uniste exitosamente:', data);
      } else {
        console.error('❌ [WAITLIST] Error:', data);
        setError(data.message || 'Error al unirse a la lista de espera');
      }
    } catch (err) {
      console.error('❌ [WAITLIST] Error de red:', err);
      setError('Error de conexión. Por favor, intenta de nuevo.');
    } finally {
      setShowAnimation(false);
    }
  };

  if (isJoined) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-8 p-6 bg-gradient-to-br from-[#C5A46D]/20 to-[#3A5C73]/20 border border-[#C5A46D]/40 rounded-xl text-center"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#C5A46D]/30 mb-4">
          <Check className="w-6 h-6 text-[#C5A46D]" />
        </div>
        <h4 className="text-xl text-[#F4F2EE] font-cormorant mb-2">
          ¡Estás en la lista prioritaria!
        </h4>
        <p className="text-sm text-[#F4F2EE]/70 font-cormorant mb-4">
          Te avisaremos cuando esté disponible la pre-venta
        </p>
        <div className="flex items-center justify-center gap-2 text-[#C5A46D]">
          <Users className="w-4 h-4" />
          <span className="text-sm font-cormorant">
            {waitlistCount.toLocaleString()} personas esperando
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="mt-8 p-6 bg-[#071317]/40 border border-[#3A5C73]/40 rounded-xl"
    >
      <div className="text-center mb-6">
        <h4 className="text-xl text-[#F4F2EE] font-cormorant mb-2">
          Lista de Espera Prioritaria
        </h4>
        <p className="text-sm text-[#F4F2EE]/70 font-cormorant mb-4">
          Asegurá tu copia. Acceso anticipado a la pre-venta.
        </p>
        <div className="flex items-center justify-center gap-2 text-[#C5A46D]/80 mb-6">
          <Users className="w-4 h-4" />
          <motion.span
            key={waitlistCount}
            initial={{ scale: 1.2, color: '#C5A46D' }}
            animate={{ scale: 1, color: '#C5A46D99' }}
            className="text-sm font-cormorant"
          >
            {waitlistCount.toLocaleString()} personas ya se unieron
          </motion.span>
        </div>
      </div>

      <motion.button
        onClick={handleJoin}
        disabled={showAnimation}
        className="w-full px-6 py-4 bg-gradient-to-r from-[#C5A46D] to-[#3A5C73] text-[#F4F2EE] rounded-lg hover:from-[#3A5C73] hover:to-[#C5A46D] transition-all duration-500 font-cormorant disabled:opacity-50"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {showAnimation ? 'Uniéndote...' : 'Unirme a la lista prioritaria'}
      </motion.button>

      <p className="text-xs text-center text-[#F4F2EE]/50 font-cormorant mt-3">
        Sin cargo · Cancelá cuando quieras
      </p>

      {error && (
        <p className="text-xs text-center text-red-500 font-cormorant mt-3">
          {error}
        </p>
      )}
    </motion.div>
  );
}