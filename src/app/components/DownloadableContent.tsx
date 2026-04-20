import { motion } from 'motion/react';
import { Download, Image, Bookmark, FileText } from 'lucide-react';
import { useState } from 'react';
import { downloadWallpaper } from './WallpaperGenerator';
import { downloadBookmark } from './BookmarkGenerator';

interface DownloadableContentProps {
  isVisible: boolean;
}

export function DownloadableContent({ isVisible }: DownloadableContentProps) {
  const [downloadedItem, setDownloadedItem] = useState<string | null>(null);

  if (!isVisible) return null;

  const handleDownload = (title: string) => {
    // Simular descarga con un mensaje visual
    setDownloadedItem(title);
    
    // Crear y descargar un archivo placeholder (PDF/imagen)
    const message = `
    🌊 ENTRE MARES - ${title.toUpperCase()}
    
    Contenido exclusivo para suscriptores
    
    Próximamente: Este contenido estará disponible para descarga
    cuando se acerque la fecha de lanzamiento (12 de marzo, 2026).
    
    Por ahora, gracias por tu paciencia y por ser parte de esta aventura.
    
    — Ángeles Alonso Saavedra
    `;
    
    // Crear un blob de texto
    const blob = new Blob([message], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EntremMares-${title.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Ocultar notificación después de 3 segundos
    setTimeout(() => {
      setDownloadedItem(null);
    }, 3000);
  };

  const downloadables = [
    {
      icon: <Image className="w-6 h-6" />,
      title: 'Wallpaper del Mar',
      description: 'Fondos de pantalla exclusivos con frases del libro',
      format: '1920x1080 / 1080x1920',
      action: () => {
        downloadWallpaper('desktop');
        setTimeout(() => downloadWallpaper('mobile'), 500);
        setDownloadedItem('Wallpaper del Mar');
        setTimeout(() => setDownloadedItem(null), 3000);
      },
    },
    {
      icon: <Bookmark className="w-6 h-6" />,
      title: 'Bookmark Digital',
      description: 'Marcador con cuenta regresiva personalizada',
      format: 'PNG',
      action: () => {
        downloadBookmark();
        setDownloadedItem('Bookmark Digital');
        setTimeout(() => setDownloadedItem(null), 3000);
      },
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Primera Página',
      description: 'Lee el inicio de Entre Mares en exclusiva',
      format: 'TXT',
      action: () => handleDownload('Primera Página'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="mt-12 p-8 bg-[#071317]/60 backdrop-blur-sm border border-[#3A5C73]/40 rounded-2xl"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl md:text-3xl text-[#F4F2EE] font-cormorant mb-3">
          Contenido Exclusivo
        </h3>
        <p className="text-[#F4F2EE]/70 font-cormorant italic">
          Gracias por unirte. Estos recursos son solo para vos.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {downloadables.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + idx * 0.1 }}
            className="group"
          >
            <button
              onClick={item.action}
              className="w-full p-6 bg-[#0A1C26]/60 border border-[#3A5C73]/40 rounded-lg hover:bg-[#C5A46D]/10 hover:border-[#C5A46D]/60 transition-all duration-300 text-left"
            >
              <div className="flex items-start gap-4">
                <div className="text-[#C5A46D] group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <div className="flex-1">
                  <h4 className="text-lg text-[#F4F2EE] font-cormorant mb-2">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[#F4F2EE]/70 font-cormorant mb-3">
                    {item.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-[#C5A46D]/80 font-cormorant">
                    <Download className="w-3 h-3" />
                    <span>{item.format}</span>
                  </div>
                </div>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Notificación elegante flotante */}
      {downloadedItem && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          className="fixed bottom-8 right-8 z-[100] bg-[#C5A46D] text-[#071317] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 max-w-sm"
        >
          <div className="bg-[#071317] rounded-full p-2">
            <Download className="w-5 h-5 text-[#C5A46D]" />
          </div>
          <div>
            <p className="font-cormorant font-semibold text-lg">
              ¡Descargado!
            </p>
            <p className="font-cormorant text-sm opacity-90">
              {downloadedItem}
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}