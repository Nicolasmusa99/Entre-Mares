import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { X, RefreshCw, Trash2, Lock } from 'lucide-react';

interface Subscriber {
  email: string;
  subscribedAt: string;
  firstClueDelivered: boolean;
}

export function AdminPanel() {
  const [isVisible, setIsVisible] = useState(false);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check URL param for admin mode
  useEffect(() => {
    const checkVisibility = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'true') {
        setIsVisible(true);
      }
    };

    checkVisibility();
    window.addEventListener('popstate', checkVisibility);
    return () => window.removeEventListener('popstate', checkVisibility);
  }, []);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      // Usamos timestamp para evitar caché sin enviar headers complejos que bloqueen CORS
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a978870c/stats?t=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      
      const data = await response.json();
      if (data.subscribers) {
        // Ordenar por fecha, más reciente primero
        const sorted = data.subscribers.sort((a: Subscriber, b: Subscriber) => 
          new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime()
        );
        setSubscribers(sorted);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSubscribers();
    }
  }, [isAuthenticated]);

  const handleDelete = async (email: string) => {
    if (!confirm(`¿Estás seguro de eliminar a ${email}? Esta acción no se puede deshacer.`)) return;

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a978870c/delete-subscriber`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email }),
      });
      
      if (response.ok) {
        setSubscribers(prev => prev.filter(s => s.email !== email));
      } else {
        alert('Error al eliminar el registro');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      alert('Error de conexión');
    }
  };

  if (!isVisible) return null;

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071317]/95 backdrop-blur-sm p-4">
        <div className="bg-[#0A1C26] p-8 rounded-lg border border-[#C5A46D]/30 max-w-md w-full text-center shadow-2xl">
          <div className="flex justify-center mb-4 text-[#C5A46D]">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl text-[#C5A46D] font-cormorant mb-2">Panel de Control</h2>
          <p className="text-[#F4F2EE]/60 text-sm mb-6">Acceso restringido para administración</p>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            if (password === 'mares2026') setIsAuthenticated(true);
            else alert('Contraseña incorrecta');
          }} className="space-y-4">
            <input 
              type="password" 
              placeholder="Contraseña de acceso"
              className="w-full bg-[#071317] border border-[#3A5C73] text-[#F4F2EE] px-4 py-3 rounded focus:outline-none focus:border-[#C5A46D] transition-colors font-sans"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <button 
              type="submit"
              className="w-full bg-[#C5A46D] text-[#071317] px-6 py-3 rounded font-bold hover:bg-[#b08d55] transition-colors uppercase tracking-wider text-sm"
            >
              Acceder
            </button>
          </form>
          
          <button 
            onClick={() => {
              setIsVisible(false);
              // Limpiar URL sin recargar
              const url = new URL(window.location.href);
              url.searchParams.delete('admin');
              window.history.pushState({}, '', url.toString());
            }}
            className="block w-full mt-6 text-[#3A5C73] hover:text-[#F4F2EE] text-sm transition-colors"
          >
            Volver al sitio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071317]/95 backdrop-blur-sm overflow-y-auto py-10 px-4">
      <div className="bg-[#0A1C26] rounded-lg border border-[#C5A46D]/30 max-w-5xl w-full shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-[#3A5C73]/30 flex justify-between items-center bg-[#071317]/50 sticky top-0 z-10">
          <div>
            <h2 className="text-2xl md:text-3xl text-[#C5A46D] font-cormorant">Suscriptores</h2>
            <p className="text-[#F4F2EE]/50 text-sm font-sans mt-1">Total registrados: {subscribers.length}</p>
          </div>
          <div className="flex gap-3">
             <button 
              onClick={fetchSubscribers}
              className="flex items-center gap-2 px-4 py-2 bg-[#3A5C73]/20 hover:bg-[#3A5C73]/40 text-[#F4F2EE] rounded transition-colors text-sm"
              title="Actualizar lista"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button 
              onClick={() => {
                setIsVisible(false);
                setIsAuthenticated(false);
                const url = new URL(window.location.href);
                url.searchParams.delete('admin');
                window.history.pushState({}, '', url.toString());
              }}
              className="flex items-center gap-2 px-4 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-200 rounded transition-colors text-sm"
            >
              <X size={16} />
              <span className="hidden sm:inline">Cerrar</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-0">
          {loading && subscribers.length === 0 ? (
            <div className="p-12 text-center text-[#F4F2EE]/50">
              <RefreshCw className="animate-spin mx-auto mb-4" size={32} />
              <p>Cargando registros...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#0A1C26] shadow-sm z-10">
                <tr className="border-b border-[#3A5C73]/50">
                  <th className="p-4 text-[#C5A46D] font-cormorant text-lg font-normal">Email</th>
                  <th className="p-4 text-[#C5A46D] font-cormorant text-lg font-normal hidden sm:table-cell">Fecha Registro</th>
                  <th className="p-4 text-[#C5A46D] font-cormorant text-lg font-normal">Estado</th>
                  <th className="p-4 text-[#C5A46D] font-cormorant text-lg font-normal text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((sub) => (
                  <tr key={sub.email} className="border-b border-[#3A5C73]/20 hover:bg-[#C5A46D]/5 transition-colors group">
                    <td className="p-4 text-[#F4F2EE] font-sans text-sm font-medium">{sub.email}</td>
                    <td className="p-4 text-[#F4F2EE]/60 text-sm font-sans hidden sm:table-cell">
                      {new Date(sub.subscribedAt).toLocaleDateString('es-AR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4">
                      {sub.firstClueDelivered ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-500/20">
                          Email Enviado
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-900/30 text-yellow-400 border border-yellow-500/20">
                          Pendiente
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(sub.email)}
                        className="p-2 text-[#3A5C73] hover:text-red-400 hover:bg-red-900/10 rounded transition-all opacity-50 group-hover:opacity-100"
                        title="Eliminar registro"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {subscribers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-[#F4F2EE]/40 italic font-cormorant text-xl">
                      El mar está en calma. No hay suscriptores aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-[#3A5C73]/30 bg-[#071317]/50 text-xs text-[#F4F2EE]/30 text-center font-sans">
          Panel de Administración Entre Mares — v1.0
        </div>
      </div>
    </div>
  );
}