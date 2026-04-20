// Utilidad para generar bookmarks descargables
export function generateBookmark() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // Dimensiones de bookmark estándar (vertical)
  canvas.width = 600;
  canvas.height = 2100;

  // Fondo degradado
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#071317');
  gradient.addColorStop(0.5, '#0A1C26');
  gradient.addColorStop(1, '#071317');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borde decorativo
  ctx.strokeStyle = '#C5A46D';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Línea decorativa superior
  ctx.strokeStyle = '#3A5C73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 150);
  ctx.lineTo(canvas.width - 60, 150);
  ctx.stroke();

  // Título
  ctx.font = 'bold italic 80px serif';
  ctx.fillStyle = '#F4F2EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENTRE', canvas.width / 2, 250);
  ctx.fillText('MARES', canvas.width / 2, 350);

  // Línea decorativa media
  ctx.strokeStyle = '#3A5C73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 450);
  ctx.lineTo(canvas.width - 60, 450);
  ctx.stroke();

  // Cuenta regresiva (calcular días hasta el 12 de marzo de 2026)
  const targetDate = new Date('2026-03-28T00:00:00');
  const today = new Date();
  const daysLeft = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  ctx.font = 'bold 120px serif';
  ctx.fillStyle = '#C5A46D';
  ctx.fillText(daysLeft.toString(), canvas.width / 2, 650);

  ctx.font = 'italic 50px serif';
  ctx.fillStyle = '#F4F2EE';
  ctx.fillText('días para el lanzamiento', canvas.width / 2, 750);

  // Fecha
  ctx.font = '45px serif';
  ctx.fillStyle = '#3A5C73';
  ctx.fillText('28 de marzo, 2026', canvas.width / 2, 850);

  // Frase poética
  ctx.font = 'italic 40px serif';
  ctx.fillStyle = '#F4F2EE';
  const poeticLines = [
    '"El mar guarda',
    'secretos que pronto',
    'saldrán a la luz"',
  ];

  poeticLines.forEach((line, index) => {
    ctx.fillText(line, canvas.width / 2, 1050 + index * 60);
  });

  // Línea decorativa inferior
  ctx.strokeStyle = '#3A5C73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 1300);
  ctx.lineTo(canvas.width - 60, 1300);
  ctx.stroke();

  // Autora
  ctx.font = 'italic 45px serif';
  ctx.fillStyle = '#C5A46D';
  ctx.fillText('Ángeles Alonso Saavedra', canvas.width / 2, 1400);

  // Website
  ctx.font = '35px serif';
  ctx.fillStyle = '#3A5C73';
  ctx.fillText('entremares.blog', canvas.width / 2, 1500);

  // Decoración inferior - olas
  ctx.strokeStyle = 'rgba(197, 164, 109, 0.3)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      const y = 1700 + Math.sin((x + i * 100) / 50) * 30 + i * 50;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  // Marca de agua
  ctx.font = 'italic 30px serif';
  ctx.fillStyle = 'rgba(244, 242, 238, 0.3)';
  ctx.fillText('© 2026 Ángeles Alonso Saavedra', canvas.width / 2, 2000);

  return canvas;
}

export function downloadBookmark() {
  const canvas = generateBookmark();
  
  canvas.toBlob((blob) => {
    if (!blob) return;
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'EntreMares-Bookmark.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
