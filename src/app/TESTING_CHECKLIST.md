# 🧪 CHECKLIST DE TESTING - Entre Mares

## ✅ ELEMENTOS INTERACTIVOS QUE DEBEN FUNCIONAR:

### 1. **Loading Screen** (Al cargar la página)
- [ ] Se muestra la pantalla de carga al inicio
- [ ] Animación de olas
- [ ] Transición suave al contenido

### 2. **Custom Cursor** (Desktop)
- [ ] Cursor personalizado en desktop
- [ ] Cambia al pasar sobre elementos interactivos

### 3. **Scroll Progress** (Barra superior)
- [ ] Barra de progreso en la parte superior
- [ ] Se llena mientras scrolleas

### 4. **Audio Toggle** (Botón de sonido)
- [ ] Botón visible en esquina
- [ ] Click activa/desactiva sonido ambiente

### 5. **Share Button** (Botón compartir)
- [ ] Botón visible arriba a la izquierda
- [ ] Click abre nativo share o copia URL
- [ ] Muestra "¡Copiado!" después

### 6. **Badge System** (Logros/insignias)
- [ ] Se muestran badges cuando se desbloquean
- [ ] "Primer Paso" al suscribirse
- [ ] "Explorador" al desbloquear galería

### 7. **Easter Egg** (Icono de ola abajo izquierda)
- [ ] Icono de ola semi-transparente visible
- [ ] Click 3 veces muestra mensaje secreto
- [ ] Modal se cierra al hacer click

### 8. **Countdown** (Cuenta regresiva)
- [ ] Muestra días/horas/minutos/segundos hasta 12 marzo 2026
- [ ] Se actualiza en tiempo real

### 9. **Botón "Recibir la primera pista"** (Hero section)
- [ ] Click hace scroll suave al formulario
- [ ] Animación hover

### 10. **Email Form** (Formulario de suscripción)
- [ ] Permite ingresar email
- [ ] Valida formato de email
- [ ] Envía al servidor
- [ ] Muestra mensaje de éxito
- [ ] Desbloquea la galería
- [ ] Muestra contenido adicional

### 11. **Secret Gallery** (Galería secreta)
- [ ] Bloqueada por defecto
- [ ] Se desbloquea después de suscribirse
- [ ] Muestra 4 imágenes
- [ ] Navegación con flechas
- [ ] Lightbox modal al hacer click en imagen

### 12. **Downloadable Content** (Solo visible después de suscripción)
- [ ] Aparece después de suscribirse
- [ ] 3 botones de descarga funcionan
- [ ] Muestran alerts (demo)

### 13. **Notification Preferences** (Solo visible después de suscripción)
- [ ] Aparece después de suscribirse
- [ ] Checkboxes se pueden marcar/desmarcar
- [ ] Botón "Guardar" funciona

### 14. **Pre-Order Waitlist** (Solo visible después de suscripción)
- [ ] Aparece después de suscribirse
- [ ] Botón de "Unirme" funciona

### 15. **Testing Panel** (Botón 🔧 abajo derecha)
- [ ] Botón visible en esquina inferior derecha
- [ ] Click abre/cierra panel
- [ ] Test de suscripción funciona
- [ ] Reenvío de email funciona (solo nicolasmusa.nm@gmail.com)
- [ ] Ver estadísticas funciona

---

## 🔥 FLUJO CRÍTICO DE EMAILS:

### Escenario A: Email permitido (nicolasmusa.nm@gmail.com)
1. Ir al formulario
2. Ingresar: `nicolasmusa.nm@gmail.com`
3. Click "Desbloquear pista"
4. ✅ Debe mostrar: "¡Listo! Revisá tu correo para la primera pista."
5. ✅ Galería se desbloquea
6. ✅ Aparecen secciones adicionales
7. ✅ Email llega a inbox (o SPAM)

### Escenario B: Otro email
1. Ir al formulario
2. Ingresar: `test@ejemplo.com`
3. Click "Desbloquear pista"
4. ✅ Debe mostrar: "Email guardado. La primera pista llegará pronto."
5. ✅ Galería se desbloquea
6. ✅ Aparecen secciones adicionales
7. ℹ️ Email NO se envía (limitación Resend)

---

## 🛠️ DEBUGGING:

### Consola del navegador (F12)
Buscar estos logs:
- `🔵 [SUBSCRIBE]` - Proceso de suscripción
- `🔧 [TESTING]` - Panel de testing
- `📧 [SUBSCRIBE]` - Envío de emails (en servidor)

### Panel de Testing (🔧 Testing)
1. **Test de Suscripción**: Probar flujo completo
2. **Reenviar Email**: Solo para nicolasmusa.nm@gmail.com
3. **Ver Estadísticas**: Lista de todos los suscriptores

---

## ⚠️ LIMITACIONES CONOCIDAS:

1. **Resend** solo permite enviar a `nicolasmusa.nm@gmail.com` sin dominio verificado
2. Los emails pueden ir a **SPAM** - siempre revisar esa carpeta
3. Para producción necesitás **verificar un dominio** en https://resend.com/domains

---

## 📊 SERVIDOR (Edge Functions):

### Endpoints disponibles:
- `POST /make-server-a978870c/subscribe` - Suscripción
- `POST /make-server-a978870c/resend-email` - Reenviar email
- `GET /make-server-a978870c/stats` - Estadísticas
- `GET /make-server-a978870c/health` - Health check

### Logs del servidor:
Ver en Supabase Dashboard → Edge Functions → server → Logs
