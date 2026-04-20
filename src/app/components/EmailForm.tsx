import { useState } from 'react';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface EmailFormProps {
  onSubmitSuccess: () => void;
  onEmailChange?: (email: string) => void; // Callback para pasar el email al padre
}

export function EmailForm({ onSubmitSuccess, onEmailChange }: EmailFormProps) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setErrorMessage('Por favor ingresa un email válido');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    
    try {
      console.log('🔵 Enviando suscripción a:', `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/subscribe`);
      console.log('🔵 Email:', email);
      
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

      console.log('🔵 Response status:', response.status);
      console.log('🔵 Response ok:', response.ok);

      const data = await response.json();
      console.log('🔵 Response data:', data);

      // Caso especial: Usuario ya registrado
      if (data.alreadySubscribed) {
        setIsLoading(false);
        setIsSubmitted(true);
        setSuccessMessage('¡Ya estás suscrito/a! 🌊 La galería secreta está desbloqueada para vos.');
        onSubmitSuccess();
        localStorage.setItem('entreMares_email', email);
        localStorage.setItem('entreMares_emailSent', 'true');
        return;
      }

      if (!response.ok) {
        console.error('❌ Error del servidor:', data);
        throw new Error(data.details || data.error || 'Error al suscribirse');
      }

      setIsLoading(false);
      setIsSubmitted(true);
      
      // Mensaje personalizado según si el email fue enviado o no
      if (data.emailSent) {
        setSuccessMessage('¡Bienvenido/a! Revisa tu correo (y spam) 📧');
      } else if (data.emailError) {
        // Si hubo un error específico de email, mostrarlo
        setSuccessMessage(`Suscripción exitosa! ⚠️ Email pendiente: ${data.emailErrorDetails?.message || 'Error al enviar'}`);
      } else {
        setSuccessMessage(data.message || 'Suscripción exitosa!');
      }
      
      onSubmitSuccess();
      
      // Store in localStorage
      localStorage.setItem('entreMares_email', email);
      localStorage.setItem('entreMares_emailSent', data.emailSent ? 'true' : 'false');
      
      // Logging detallado
      if (!data.emailSent) {
        console.log('⚠️ [FORM] Email guardado pero NO enviado');
        if (data.emailError) {
          console.log('⚠️ [FORM] Razón:', data.emailErrorDetails?.message);
          console.log('⚠️ [FORM] Error completo:', data.emailError);
        }
      } else {
        console.log('✅ [FORM] Email enviado exitosamente!');
      }
      
    } catch (error) {
      console.error('❌❌❌ Error completo al suscribirse:', error);
      console.error('❌❌❌ Error message:', error.message);
      console.error('❌❌❌ Error stack:', error.stack);
      setIsLoading(false);
      setErrorMessage(error.message || 'Error al procesar la suscripción. Intenta nuevamente.');
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#C5A46D]/20 mb-6">
          <svg
            className="w-8 h-8 text-[#C5A46D]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-lg md:text-xl text-[#F4F2EE] font-cormorant italic mb-2">
          {successMessage || 'Bienvenido/a a bordo.'}
        </p>
        {localStorage.getItem('entreMares_emailSent') === 'true' && (
          <>
            <p className="text-sm text-[#C5A46D] font-cormorant mb-2">
              Revisá tu correo electrónico 📧
            </p>
            <p className="text-xs text-[#3A5C73] font-cormorant">
              (Revisá también la carpeta de SPAM)
            </p>
          </>
        )}
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrorMessage('');
            if (onEmailChange) {
              onEmailChange(e.target.value);
            }
          }}
          placeholder="tu@email.com"
          required
          className="flex-1 px-6 py-4 bg-[#071317]/60 border border-[#3A5C73]/40 rounded-lg text-[#F4F2EE] placeholder:text-[#3A5C73] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/50 focus:border-[#C5A46D]/50 transition-all font-cormorant"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-8 py-4 bg-[#C5A46D] text-[#071317] rounded-lg hover:bg-[#3A5C73] hover:text-[#F4F2EE] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap font-cormorant"
        >
          {isLoading ? 'Enviando...' : 'Desbloquear pista'}
        </button>
      </div>
      
      {errorMessage && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-400 text-sm mt-3 font-cormorant text-center"
        >
          {errorMessage}
        </motion.p>
      )}
    </form>
  );
}