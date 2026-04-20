// Utilidad para generar wallpapers descargables
export function generateWallpaper(orientation: 'desktop' | 'mobile') {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // Dimensiones según orientación
  if (orientation === 'desktop') {
    canvas.width = 1920;
    canvas.height = 1080;
  } else {
    canvas.width = 1080;
    canvas.height = 1920;
  }

  // Fondo degradado marino oscuro
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#0A1C26');
  gradient.addColorStop(0.5, '#071317');
  gradient.addColorStop(1, '#0A1C26');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Efecto de ondas sutiles
  ctx.strokeStyle = 'rgba(58, 92, 115, 0.15)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      const y = canvas.height / 2 + Math.sin((x + i * 200) / 100) * 50 + i * 100;
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  // Texto principal
  ctx.font = 'italic 120px serif';
  ctx.fillStyle = '#F4F2EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Agregar la frase
  const phrase = orientation === 'desktop'
    ? '"El mar guarda secretos que pronto\nsaldrán a la luz"'
    : '"El mar guarda\nsecretos que pronto\nsaldrán a la luz"';

  const lines = phrase.split('\n');
  const lineHeight = 140;
  const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, canvas.width / 2, startY + index * lineHeight);
  });

  // Subtítulo
  ctx.font = 'italic 50px serif';
  ctx.fillStyle = '#C5A46D';
  ctx.fillText('ENTRE MARES', canvas.width / 2, canvas.height - 150);

  // Fecha
  ctx.font = '30px serif';
  ctx.fillStyle = '#3A5C73';
  ctx.fillText('12 de marzo, 2026', canvas.width / 2, canvas.height - 80);

  return canvas;
}

export function downloadWallpaper(orientation: 'desktop' | 'mobile') {
  const canvas = generateWallpaper(orientation);
  
  canvas.toBlob((blob) => {
    if (!blob) return;
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EntreMares-Wallpaper-${orientation === 'desktop' ? '1920x1080' : '1080x1920'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
