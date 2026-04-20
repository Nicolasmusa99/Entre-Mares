# 🔍 GUÍA DE DEBUGGING - Sistema de Emails

## 🎯 OBJETIVO: Diagnosticar por qué no funciona el envío de emails

---

## ✅ PASO 1: PROBAR CON EL PANEL DE TESTING

### 1.1 Abrir el Panel
1. **Recargá la página** (F5)
2. **Abrí la consola** del navegador (F12 → pestaña "Console")
3. Click en el botón **"🔧 Testing"** (esquina inferior derecha)

### 1.2 Probar Suscripción con Email Permitido
1. En el panel, en "🧪 Test de Suscripción"
2. Ingresá: `nicolasmusa.nm@gmail.com`
3. Click en **"Probar Suscripción"**
4. **MIRÁ LA CONSOLA** - Deberías ver logs como:
   ```
   🔧 [TEST SUBSCRIBE] ========================================
   🔧 [TEST SUBSCRIBE] Probando suscripción con: nicolasmusa.nm@gmail.com
   🔧 [TEST SUBSCRIBE] URL: https://[...].supabase.co/functions/v1/make-server-a978870c/subscribe
   🔧 [TEST SUBSCRIBE] Response status: 200
   🔧 [TEST SUBSCRIBE] Response data: { "success": true, "message": "...", "emailSent": true }
   ```

### 1.3 Interpretar Resultados

#### ✅ **CASO EXITOSO:**
- Panel muestra: `✅ SUSCRIPCIÓN OK`
- `Email enviado: SÍ ✅`
- Consola muestra: `Response status: 200`
- **Acción:** Revisá tu correo (nicolasmusa.nm@gmail.com) - **MIRÁ SPAM**

#### ⚠️ **CASO: Email guardado pero no enviado:**
- Panel muestra: `✅ SUSCRIPCIÓN OK`
- `Email enviado: NO ⚠️`
- Consola muestra: `Response status: 200`
- **Significa:** El email se guardó en la base de datos pero NO se envió
- **Posibles causas:**
  - Email no es `nicolasmusa.nm@gmail.com`
  - API Key de Resend no está configurada
  - Error en la API de Resend

#### ❌ **CASO ERROR:**
- Panel muestra: `❌ ERROR`
- Consola muestra: `Response status: 400/500`
- **Mirá el mensaje de error** en el panel

---

## 🔎 PASO 2: REVISAR LOGS DEL SERVIDOR

### 2.1 Ir a Supabase Dashboard
1. Abrí: https://supabase.com/dashboard
2. Seleccioná tu proyecto
3. En el menú lateral: **Edge Functions** → **server**
4. Click en pestaña **"Logs"**

### 2.2 Buscar los Logs de Suscripción
Buscá líneas que digan:
```
📧 [SUBSCRIBE] Iniciando proceso de suscripción...
📧 [SUBSCRIBE] Email recibido: nicolasmusa.nm@gmail.com
📧 [SUBSCRIBE] Resend API Key ENCONTRADA (re_...)
📧 [SUBSCRIBE] Email recibido: "nicolasmusa.nm@gmail.com"
📧 [SUBSCRIBE] Email normalizado: "nicolasmusa.nm@gmail.com"
📧 [SUBSCRIBE] Email permitido: "nicolasmusa.nm@gmail.com"
📧 [SUBSCRIBE] ¿Puede enviar?: true
📧 [SUBSCRIBE] Enviando email con Resend...
📧 [SUBSCRIBE] Resend response status: 200
✅ [SUBSCRIBE] Email enviado exitosamente
```

### 2.3 Diagnósticos Según los Logs

#### 🔴 **NO VEO LOGS:**
- **Problema:** El servidor no está recibiendo requests
- **Soluciones:**
  1. Verificá que el proyecto de Supabase esté activo
  2. Revisá la URL en la consola del navegador
  3. Verificá CORS (debería estar habilitado para `*`)

#### 🟡 **Veo: `Resend API Key NO ENCONTRADA`**
- **Problema:** La variable de entorno `RESEND_API_KEY` no existe
- **Solución:** Pero vos dijiste que ya la configuraste... revisá si el nombre es exacto

#### 🟡 **Veo: `¿Puede enviar?: false`**
- **Problema:** El email no coincide exactamente con `nicolasmusa.nm@gmail.com`
- **Solución:** 
  - Mirá los logs que dicen "Email recibido" y "Email normalizado"
  - Puede haber espacios extras o mayúsculas

#### 🟡 **Veo: `Resend response status: 403` o `validation_error`**
- **Problema:** Resend rechaza el envío (dominio no verificado)
- **Logs adicionales:**
  ```
  ⚠️ [SUBSCRIBE] Limitación de Resend: Solo puede enviar a nicolasmusa.nm@gmail.com sin dominio verificado
  ```
- **Solución:** Esto es normal si no tenés dominio verificado

#### 🔴 **Veo: `Resend response status: 401`**
- **Problema:** API Key inválida o vencida
- **Solución:** 
  1. Ir a https://resend.com/api-keys
  2. Verificar que la key esté activa
  3. Si no, crear una nueva y actualizarla en Supabase

---

## 🧪 PASO 3: USAR HERRAMIENTA DE REENVÍO

### 3.1 Primero Suscribite
1. Usá el formulario normal o el panel de testing
2. Suscribite con: `nicolasmusa.nm@gmail.com`
3. Esperá confirmación de "suscripción exitosa"

### 3.2 Reenviar Email
1. En el panel de testing
2. Sección: **"Reenviar Email"**
3. Ingresá: `nicolasmusa.nm@gmail.com`
4. Click **"Reenviar Primera Pista"**
5. **Mirá la consola**

### 3.3 Revisar Logs de Reenvío
En logs de Supabase deberías ver:
```
📧 Reenviando email a: nicolasmusa.nm@gmail.com
✅ Email reenviado exitosamente a nicolasmusa.nm@gmail.com
```

---

## 📧 PASO 4: REVISAR TU CORREO

### 4.1 Verificar en Gmail
1. Ir a: https://gmail.com
2. Login con: nicolasmusa.nm@gmail.com
3. **PRIMERO: Revisar SPAM/CORREO NO DESEADO**
4. Buscar email de: `onboarding@resend.dev`
5. Asunto: `"La primera pista - Entre Mares"` o `"Tu primera pista de Entre Mares"`

### 4.2 Si No Llega
- Esperar 2-3 minutos (puede demorar)
- Revisar **todas las carpetas** (Promociones, Social, etc.)
- Buscar en Gmail: `from:resend.dev`

---

## 🔥 PASO 5: TEST MANUAL CON CURL (AVANZADO)

Si todo lo anterior falla, probá directamente con la API:

```bash
# 1. Probar el health check
curl https://[TU-PROJECT-ID].supabase.co/functions/v1/make-server-a978870c/health \
  -H "Authorization: Bearer [TU-ANON-KEY]"

# Debería responder: {"status":"ok"}

# 2. Probar suscripción
curl -X POST https://[TU-PROJECT-ID].supabase.co/functions/v1/make-server-a978870c/subscribe \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [TU-ANON-KEY]" \
  -d '{"email":"nicolasmusa.nm@gmail.com"}'

# Debería responder: {"success":true,"message":"...","emailSent":true}
```

---

## 📊 PASO 6: VER ESTADÍSTICAS

En el panel de testing:
1. Click **"Ver Estadísticas"**
2. Debería mostrar:
   - Total de suscriptores
   - Lista de emails

Si ves tu email en la lista pero no recibiste el correo:
- El problema está en el envío (Resend)
- No en el guardado (Supabase)

---

## ❓ PREGUNTAS DE DIAGNÓSTICO

### P1: ¿El email se guardó en la base de datos?
- **Cómo verificar:** Click "Ver Estadísticas" en panel de testing
- **Si SÍ:** El problema es solo el envío de emails
- **Si NO:** El problema es el servidor o la conexión

### P2: ¿La API Key de Resend está configurada?
- **Cómo verificar:** Mirá logs del servidor, buscá "RESEND_API_KEY"
- **Si NO:** Configurala en Supabase (pero vos dijiste que ya la tenés)

### P3: ¿El servidor responde?
- **Cómo verificar:** Consola del navegador, buscá "Response status"
- **Si NO:** Problema de Edge Functions o CORS

### P4: ¿Resend acepta tu API Key?
- **Cómo verificar:** Logs del servidor, buscá "Resend response status"
- **Si 401:** API Key inválida
- **Si 403:** Limitación de dominio (normal)
- **Si 200:** ✅ Email enviado!

---

## 🎯 PRÓXIMOS PASOS SEGÚN RESULTADO

### ✅ **Si todo funciona pero no llega el email:**
1. Esperar 5 minutos
2. Revisar SPAM exhaustivamente
3. Buscar en Gmail: `from:@resend.dev`
4. Contactar soporte de Resend

### ⚠️ **Si el problema es la API Key:**
1. Ir a https://resend.com/api-keys
2. Crear nueva API Key
3. Copiarla
4. En Supabase: Settings → Secrets → RESEND_API_KEY → Update

### 🔴 **Si el servidor no responde:**
1. Verificar que el Edge Function esté deployed
2. Revisar logs de errores en Supabase
3. Probar el health check endpoint

---

## 📞 INFORMACIÓN DE CONTACTO

**Si seguiste TODOS los pasos y sigue sin funcionar:**

Enviame:
1. Screenshot de la consola (logs completos)
2. Screenshot de los logs del servidor (Supabase)
3. Screenshot del panel de testing (mensaje de error)
4. Confirmación de que revisaste SPAM

Con esa info puedo diagnosticar exactamente qué está pasando.
