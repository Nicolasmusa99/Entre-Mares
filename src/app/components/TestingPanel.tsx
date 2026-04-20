import { useState } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function TestingPanel() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [showPanel, setShowPanel] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [serverLogs, setServerLogs] = useState<string>('');

  const testResendDirect = async () => {
    setIsLoading(true);
    setMessage('');
    setServerLogs('');

    try {
      console.log('🔧 [TEST RESEND] ========================================');
      console.log('🔧 [TEST RESEND] Probando API de Resend directamente...');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/test-resend`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: 'nicolasmusa.nm@gmail.com' }),
        }
      );

      console.log('🔧 [TEST RESEND] Response status:', response.status);
      
      const data = await response.json();
      console.log('🔧 [TEST RESEND] Response data:', JSON.stringify(data, null, 2));

      setServerLogs(JSON.stringify(data, null, 2));

      if (response.ok && data.success) {
        setMessage(`✅ TEST EXITOSO\n\nResend está configurado correctamente.\n\nDetalles:\n${JSON.stringify(data.details, null, 2)}`);
      } else {
        setMessage(`❌ TEST FALLÓ\n\nError: ${data.error || 'Error desconocido'}\n\nDetalles:\n${JSON.stringify(data.details, null, 2)}`);
      }
    } catch (error) {
      console.error('🔧 [TEST RESEND] Error:', error);
      setMessage(`❌ ERROR\n\n${error.message}`);
    } finally {
      setIsLoading(false);
      console.log('🔧 [TEST RESEND] ======================================== FIN');
    }
  };

  const deleteAndRetry = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      console.log('🔧 [DELETE & RETRY] ========================================');
      console.log('🔧 [DELETE & RETRY] Paso 1: Eliminando suscriptor...');
      
      // Paso 1: Eliminar
      const deleteResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/delete-subscriber`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: 'nicolasmusa.nm@gmail.com' }),
        }
      );

      const deleteData = await deleteResponse.json();
      console.log('🔧 [DELETE & RETRY] Delete response:', deleteData);

      if (!deleteResponse.ok) {
        setMessage(`❌ Error al eliminar: ${deleteData.error}`);
        return;
      }

      console.log('✅ [DELETE & RETRY] Suscriptor eliminado');
      console.log('🔧 [DELETE & RETRY] Paso 2: Esperando 1 segundo...');
      
      // Esperar 1 segundo
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('🔧 [DELETE & RETRY] Paso 3: Suscribiendo nuevamente...');

      // Paso 2: Suscribir nuevamente
      const subscribeResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/subscribe`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: 'nicolasmusa.nm@gmail.com' }),
        }
      );

      const subscribeData = await subscribeResponse.json();
      console.log('🔧 [DELETE & RETRY] Subscribe response:', subscribeData);

      if (subscribeResponse.ok) {
        setMessage(`✅ RESET EXITOSO\n\n1. Suscriptor eliminado ✓\n2. Vuelto a suscribir ✓\n\nEmail enviado: ${subscribeData.emailSent ? 'SÍ ✅' : 'NO ⚠️'}\n\n${subscribeData.emailSent ? '�� Revisá tu correo (nicolasmusa.nm@gmail.com)!\n\n⚠️ IMPORTANTE: Revisá la carpeta SPAM' : '⚠️ El email no se envió. Mirá los logs del servidor en Supabase.'}`);
        
        // Limpiar localStorage también
        localStorage.removeItem('entreMares_email');
      } else {
        setMessage(`⚠️ PARCIALMENTE EXITOSO\n\n1. Suscriptor eliminado ✓\n2. Error al suscribir: ${subscribeData.error}`);
      }
    } catch (error) {
      console.error('🔧 [DELETE & RETRY] Error:', error);
      setMessage(`❌ ERROR\n\n${error.message}`);
    } finally {
      setIsLoading(false);
      console.log('🔧 [DELETE & RETRY] ======================================== FIN');
    }
  };

  const testSubscribe = async () => {
    if (!testEmail || !testEmail.includes('@')) {
      setMessage('❌ Email inválido');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      console.log('🔧 [TEST SUBSCRIBE] ========================================');
      console.log('🔧 [TEST SUBSCRIBE] Probando suscripción con:', testEmail);
      console.log('🔧 [TEST SUBSCRIBE] URL:', `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/subscribe`);
      console.log('🔧 [TEST SUBSCRIBE] ========================================');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/subscribe`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: testEmail }),
        }
      );

      console.log('🔧 [TEST SUBSCRIBE] Response status:', response.status);
      console.log('🔧 [TEST SUBSCRIBE] Response headers:', Object.fromEntries(response.headers.entries()));
      
      const data = await response.json();
      console.log('🔧 [TEST SUBSCRIBE] Response data:', JSON.stringify(data, null, 2));

      if (response.ok) {
        setMessage(`✅ SUSCRIPCIÓN OK\n\nMensaje: ${data.message}\nEmail enviado: ${data.emailSent ? 'SÍ ✅' : 'NO ⚠️'}\n\n${data.emailSent ? '🎉 Revisá tu correo (y la carpeta SPAM)!' : '💾 Email guardado en base de datos'}`);
      } else {
        setMessage(`❌ ERROR\n\nStatus: ${response.status}\nError: ${data.error || 'Error desconocido'}\nDetalles: ${data.details || 'N/A'}`);
      }
    } catch (error) {
      console.error('🔧 [TEST SUBSCRIBE] ❌❌❌ Error:', error);
      console.error('🔧 [TEST SUBSCRIBE] Error completo:', JSON.stringify(error, null, 2));
      setMessage(`❌ ERROR DE CONEXIÓN\n\nMensaje: ${error.message}\n\nRevisa la consola para más detalles`);
    } finally {
      setIsLoading(false);
      console.log('🔧 [TEST SUBSCRIBE] ======================================== FIN');
    }
  };

  const resendEmail = async () => {
    if (!email || !email.includes('@')) {
      setMessage('❌ Email inválido');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      console.log('🔧 [TESTING] Reenviando email a:', email);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/resend-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      console.log('🔧 [TESTING] Response status:', response.status);
      
      const data = await response.json();
      console.log('🔧 [TESTING] Response data:', data);

      if (response.ok) {
        setMessage(`✅ ${data.message}`);
        setEmail('');
      } else {
        // Mostrar error más detallado
        const errorMsg = data.details ? `${data.error}: ${JSON.stringify(data.details)}` : data.error;
        console.error('🔧 [TESTING] Error del servidor:', errorMsg);
        setMessage(`❌ ${errorMsg}`);
      }
    } catch (error) {
      console.error('🔧 [TESTING] Error de red:', error);
      setMessage(`❌ Error de conexión: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a978870c/stats`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Botón flotante para mostrar/ocultar panel */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="fixed bottom-4 right-4 z-[9999] bg-[#C5A46D] text-[#071317] px-4 py-2 rounded-full shadow-lg hover:bg-[#d4b77d] transition-all"
        style={{ fontFamily: 'Cormorant Garamond, serif' }}
      >
        🔧 Testing
      </button>

      {/* Panel de testing */}
      {showPanel && (
        <div className="fixed bottom-20 right-4 z-[9999] bg-[#071317] border-2 border-[#C5A46D] rounded-lg p-6 shadow-2xl w-96 max-h-[70vh] overflow-auto">
          <div className="space-y-4">
            <h3
              className="text-xl text-[#C5A46D] border-b border-[#3A5C73] pb-2"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Panel de Testing
            </h3>

            {/* TEST: Probar Suscripción */}
            <div className="space-y-2">
              <label
                className="block text-sm text-[#F4F2EE]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                🧪 Test de Suscripción
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@ejemplo.com"
                className="w-full px-4 py-2 bg-[#0A1C26] border border-[#3A5C73] text-[#F4F2EE] rounded focus:outline-none focus:border-[#C5A46D]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              />
              <button
                onClick={testSubscribe}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-[#C5A46D] text-[#071317] rounded hover:bg-[#d4b77d] transition-colors disabled:opacity-50 font-semibold"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isLoading ? 'Probando...' : 'Probar Suscripción'}
              </button>
            </div>

            {/* Separador */}
            <div className="border-t border-[#3A5C73]"></div>

            {/* Reenviar email */}
            <div className="space-y-2">
              <label
                className="block text-sm text-[#F4F2EE]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Reenviar Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nicolasmusa.nm@gmail.com"
                className="w-full px-4 py-2 bg-[#0A1C26] border border-[#3A5C73] text-[#F4F2EE] rounded focus:outline-none focus:border-[#C5A46D]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              />
              <button
                onClick={resendEmail}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-[#3A5C73] text-[#F4F2EE] rounded hover:bg-[#4a6c83] transition-colors disabled:opacity-50"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isLoading ? 'Enviando...' : 'Reenviar Primera Pista'}
              </button>
              
              {/* Advertencia sobre dominio verificado */}
              <div
                className="p-2 bg-[#3A5C73]/10 border border-[#3A5C73]/30 rounded text-xs text-[#F4F2EE]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                ℹ️ Usando dominio verificado: <span className="text-[#C5A46D]">angeles@entremares.blog</span>
              </div>
            </div>

            {/* Mensaje de resultado */}
            {message && (
              <div
                className="p-3 bg-[#0A1C26] rounded text-sm text-[#F4F2EE] whitespace-pre-line"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {message}
              </div>
            )}

            {/* Estadísticas */}
            <div className="space-y-2 pt-4 border-t border-[#3A5C73]">
              <button
                onClick={getStats}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-[#3A5C73] text-[#F4F2EE] rounded hover:bg-[#4a6c83] transition-colors disabled:opacity-50"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isLoading ? 'Cargando...' : 'Ver Estadísticas'}
              </button>

              {stats && (
                <div
                  className="p-3 bg-[#0A1C26] rounded text-sm text-[#F4F2EE] space-y-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  <div>Total Suscriptores: {stats.totalSubscribers}</div>
                  {stats.subscribers && stats.subscribers.length > 0 && (
                    <div className="max-h-40 overflow-auto space-y-1">
                      <div className="text-[#C5A46D] mb-1">Lista:</div>
                      {stats.subscribers.map((sub: any, idx: number) => (
                        <div key={idx} className="text-xs text-[#3A5C73]">
                          {sub.email}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Instrucciones */}
            <div
              className="p-3 bg-[#0A1C26] rounded text-xs text-[#3A5C73] space-y-1"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <div className="text-[#C5A46D] mb-2">Instrucciones:</div>
              <div>1. Ingresa un email ya suscrito</div>
              <div>2. Click en "Reenviar Primera Pista"</div>
              <div>3. Revisa SPAM en tu email</div>
              <div className="mt-2 pt-2 border-t border-[#3A5C73]">
                <strong>Nota:</strong> Solo funciona con emails que ya se suscribieron.
              </div>
            </div>

            {/* Test Resend Direct */}
            <div className="space-y-2 pt-4 border-t border-[#3A5C73]">
              <button
                onClick={testResendDirect}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-[#3A5C73] text-[#F4F2EE] rounded hover:bg-[#4a6c83] transition-colors disabled:opacity-50"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isLoading ? 'Cargando...' : 'Test Resend Direct'}
              </button>

              {serverLogs && (
                <div
                  className="p-3 bg-[#0A1C26] rounded text-sm text-[#F4F2EE] space-y-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  <div className="text-[#C5A46D] mb-1">Logs del Servidor:</div>
                  <pre className="text-xs text-[#3A5C73]">{serverLogs}</pre>
                </div>
              )}
            </div>

            {/* Delete and Retry */}
            <div className="space-y-2 pt-4 border-t border-[#3A5C73]">
              <button
                onClick={deleteAndRetry}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-[#3A5C73] text-[#F4F2EE] rounded hover:bg-[#4a6c83] transition-colors disabled:opacity-50"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isLoading ? 'Cargando...' : 'Delete and Retry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}