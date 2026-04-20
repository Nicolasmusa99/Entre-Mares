import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "Cache-Control", "Pragma"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-a978870c/health", (c) => {
  return c.json({ status: "ok" });
});

// Subscribe endpoint
app.post('/make-server-a978870c/subscribe', async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    console.log(`📧 [SUBSCRIBE] ========================================`);
    console.log(`📧 [SUBSCRIBE] Nueva solicitud de suscripción: ${email}`);

    if (!email || !email.includes('@')) {
      console.log(`❌ [SUBSCRIBE] Email inválido: ${email}`);
      return c.json({ error: 'Email inválido' }, 400);
    }

    const subscriberKey = `subscriber:${email}`;
    const existingSubscriber = await kv.get(subscriberKey);

    console.log(`📧 [SUBSCRIBE] Verificando si existe: ${subscriberKey}`);
    console.log(`📧 [SUBSCRIBE] Resultado: ${existingSubscriber ? 'Ya existe' : 'Nuevo'}`);

    // Si ya existe pero no se envió el email, intentar enviarlo de nuevo
    if (existingSubscriber) {
      console.log(`⚠️ [SUBSCRIBE] Usuario ya suscrito: ${email}`);
      
      // Si ya se envió el email antes, no reenviarlo
      if (existingSubscriber.firstClueDelivered) {
        console.log(`ℹ️ [SUBSCRIBE] Email ya fue enviado anteriormente`);
        return c.json({ 
          message: 'Ya estás suscrito/a y recibiste tu primera pista',
          alreadySubscribed: true,
          emailSent: false,
          emailAlreadySent: true
        });
      }
      
      // Si NO se envió el email, continuar para enviarlo
      console.log(`🔄 [SUBSCRIBE] Reintentando envío de email...`);
    }

    // Guardar o actualizar suscriptor
    const subscriber = existingSubscriber || {
      email,
      subscribedAt: existingSubscriber?.subscribedAt || new Date().toISOString(),
      firstClueDelivered: false,
    };

    if (!existingSubscriber) {
      console.log(`💾 [SUBSCRIBE] Guardando en base de datos...`);
      await kv.set(subscriberKey, subscriber);
      console.log(`✅ [SUBSCRIBE] Guardado exitosamente`);
    }

    // Intentar enviar email - AHORA SIN RESTRICCIONES
    console.log(`📨 [EMAIL] Intentando enviar email de bienvenida...`);
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.log(`⚠️ [EMAIL] RESEND_API_KEY no configurada - email NO enviado`);
      return c.json({ 
        message: 'Suscripción exitosa (email pendiente)',
        emailSent: false,
        reason: 'API Key no configurada'
      });
    }

    console.log(`✅ [EMAIL] API Key encontrada`);
    console.log(`📨 [EMAIL] Enviando a: ${email}`);

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Angeles Alonso <angeles@entremares.blog>',
        reply_to: 'angeles@entremares.blog',
        to: [email],
        subject: '🌊 La primera pista - Entre Mares', // SUBSCRIBER
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&display=swap" rel="stylesheet">
          </head>
          <body style="margin: 0; padding: 0; background-color: #0A1C26; font-family: 'Cormorant Garamond', Georgia, serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td align="center" style="padding: 40px 20px;">
                  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #071317; border: 1px solid #3A5C73; border-radius: 12px; overflow: hidden;">
                    
                    <!-- Header con ola decorativa -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #0A1C26 0%, #071317 100%);">
                        <div style="text-align: center; padding: 40px 20px 30px;">
                          <h1 style="color: #C5A46D; font-size: 36px; margin: 0 0 10px 0; font-weight: 400; letter-spacing: 1px;">
                            Entre Mares
                          </h1>
                          <div style="width: 60px; height: 2px; background-color: #C5A46D; margin: 0 auto;"></div>
                        </div>
                      </td>
                    </tr>

                    <!-- Mensaje principal -->
                    <tr>
                      <td style="padding: 40px 40px 30px;">
                        <p style="font-size: 20px; line-height: 1.6; color: #F4F2EE; margin: 0 0 25px 0; text-align: center; font-style: italic;">
                          Bienvenido/a al misterio.
                        </p>
                        
                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          El mar nunca olvida. Guarda secretos en su profundidad, historias que el tiempo enterró bajo las olas. Y ahora, una de esas historias está lista para emerger.
                        </p>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 30px 0;">
                          Has dado el primer paso. Esta es tu primera pista:
                        </p>

                        <!-- Caja de pista misteriosa -->
                        <div style="background: linear-gradient(135deg, #0A1C26 0%, #071317 100%); border-left: 4px solid #C5A46D; padding: 25px; margin: 0 0 30px 0; border-radius: 4px;">
                          <p style="font-size: 18px; font-style: italic; color: #3A5C73; margin: 0; line-height: 1.7; text-align: center;">
                            A veces sanar no significa amarte incondicionalmente, sino aceptar que transitás el mundo hecho pedazos y aun así no detenés tu andar.
                          </p>
                        </div>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          Esta frase esconde más de lo que parece. Guardala bien. Cuando el libro salga a la luz el <strong style="color: #C5A46D;">28 de marzo de 2026</strong>, comprenderás su verdadero significado.
                        </p>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 30px 0;">
                          Mientras tanto, más pistas llegarán a tu correo. El misterio apenas comienza...
                        </p>

                        <!-- CTA Button -->
                        <div style="text-align: center; margin: 35px 0;">
                          <a href="https://entremares.blog" style="display: inline-block; padding: 14px 32px; background-color: #C5A46D; color: #071317; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px;">
                            Explorar la galería secreta
                          </a>
                        </div>
                      </td>
                    </tr>

                    <!-- Separador -->
                    <tr>
                      <td style="padding: 0 40px;">
                        <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #3A5C73 50%, transparent 100%);"></div>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="padding: 30px 40px;">
                        <p style="text-align: center; margin: 0 0 15px 0; color: #F4F2EE; font-size: 14px; line-height: 1.6;">
                          <em>— Angeles Alonso Saavedra</em>
                        </p>
                        <p style="text-align: center; margin: 10px 0 15px 0; font-size: 14px; line-height: 1.6;">
                          <a href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA==" style="color: #C5A46D; text-decoration: none; font-style: italic;">@thisisangeles</a>
                        </p>
                        <p style="text-align: center; margin: 0; color: #3A5C73; font-size: 13px; line-height: 1.5;">
                          Recibiste este email porque te uniste a la lista de espera de <strong>Entre Mares</strong>.<br>
                          Las olas traerán más pistas antes del lanzamiento.
                        </p>
                      </td>
                    </tr>

                    <!-- Wave decoration -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #071317 0%, #0A1C26 100%); height: 8px;">
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          `,
      }),
    });

    const responseText = await emailResponse.text();
    console.log(`📨 [EMAIL] Resend response status: ${emailResponse.status}`);
    console.log(`📨 [EMAIL] Resend response body: ${responseText}`);

    let emailSent = false;
    let emailError = null;

    if (emailResponse.ok) {
      console.log(`✅ [EMAIL] Email enviado exitosamente a: ${email}`);
      emailSent = true;
      
      // Actualizar el registro
      subscriber.firstClueDelivered = true;
      await kv.set(subscriberKey, subscriber);
    } else {
      console.log(`❌ [EMAIL] Resend rechazó el email`);
      try {
        emailError = JSON.parse(responseText);
      } catch (e) {
        emailError = { raw: responseText };
      }
      
      // Log detallado del error
      console.log(`❌ [EMAIL] Detalles del error:`);
      console.log(`   - Status: ${emailResponse.status}`);
      console.log(`   - Error: ${JSON.stringify(emailError)}`);
      
      if (emailResponse.status === 403 || emailResponse.status === 422) {
        console.log(`⚠️ [EMAIL] CAUSA PROBABLE: Email "${email}" no está autorizado`);
        console.log(`⚠️ [EMAIL] SOLUCIÓN: Verificar dominio en Resend o agregar email a "Testing emails"`);
      }
    }

    console.log(`📧 [SUBSCRIBE] ======================================== FIN`);

    return c.json({
      message: emailSent 
        ? 'Suscripción exitosa! Revisa tu email (y spam)' 
        : 'Suscripción exitosa! Email pendiente de envío',
      emailSent,
      ...(emailError && {
        emailError,
        emailErrorDetails: {
          status: emailResponse.status,
          message: emailResponse.status === 403 || emailResponse.status === 422
            ? `⚠️ RESEND EN MODO TESTING: El email "${email}" no está autorizado. Ve a https://resend.com/settings → "Testing emails" y agrégalo, o verifica tu dominio en https://resend.com/domains`
            : 'Error desconocido al enviar email'
        }
      })
    });

  } catch (error) {
    console.log(`❌ [SUBSCRIBE] Error: ${error}`);
    return c.json({ error: 'Error al procesar suscripción', details: error.message }, 500);
  }
});

// Join Waitlist endpoint - Para lista de espera prioritaria
app.post('/make-server-a978870c/join-waitlist', async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    console.log(`🎯 [WAITLIST] ========================================`);
    console.log(`🎯 [WAITLIST] Nueva solicitud lista de espera: ${email}`);

    if (!email || !email.includes('@')) {
      console.log(`❌ [WAITLIST] Email inválido: ${email}`);
      return c.json({ error: 'Email inválido' }, 400);
    }

    // Verificar que el usuario esté suscrito primero
    const subscriberKey = `subscriber:${email}`;
    const subscriber = await kv.get(subscriberKey);

    if (!subscriber) {
      console.log(`⚠️ [WAITLIST] Usuario no suscrito: ${email}`);
      return c.json({ 
        error: 'Debes suscribirte primero',
        message: 'Para unirte a la lista de espera, primero debes suscribirte con tu email.'
      }, 400);
    }

    const waitlistKey = `waitlist:${email}`;
    const existingWaitlist = await kv.get(waitlistKey);

    console.log(`🎯 [WAITLIST] Verificando si existe: ${waitlistKey}`);
    console.log(`🎯 [WAITLIST] Resultado: ${existingWaitlist ? 'Ya existe' : 'Nuevo'}`);

    if (existingWaitlist) {
      console.log(`⚠️ [WAITLIST] Usuario ya en lista de espera: ${email}`);
      
      // Si ya se envió el email antes, no reenviarlo
      if (existingWaitlist.emailSent) {
        console.log(`ℹ️ [WAITLIST] Email ya fue enviado anteriormente`);
        return c.json({ 
          message: 'Ya estás en la lista prioritaria',
          alreadyInWaitlist: true,
          emailSent: false,
          emailAlreadySent: true
        });
      }
      
      // Si NO se envió el email, continuar para enviarlo
      console.log(`🔄 [WAITLIST] Reintentando envío de email...`);
    }

    // Guardar o actualizar en waitlist
    const waitlistEntry = existingWaitlist || {
      email,
      joinedAt: existingWaitlist?.joinedAt || new Date().toISOString(),
      emailSent: false,
    };

    if (!existingWaitlist) {
      console.log(`💾 [WAITLIST] Guardando en base de datos...`);
      await kv.set(waitlistKey, waitlistEntry);
      console.log(`✅ [WAITLIST] Guardado exitosamente`);
    }

    // Obtener contador real de waitlist
    const allWaitlist = await kv.getByPrefix('waitlist:');
    const waitlistCount = allWaitlist.length;
    console.log(`📊 [WAITLIST] Total en lista de espera: ${waitlistCount}`);

    // Intentar enviar email
    console.log(`📨 [WAITLIST EMAIL] Intentando enviar email...`);
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.log(`⚠️ [WAITLIST EMAIL] RESEND_API_KEY no configurada - email NO enviado`);
      return c.json({ 
        message: 'Te uniste a la lista de espera (email pendiente)',
        emailSent: false,
        waitlistCount,
        reason: 'API Key no configurada'
      });
    }

    console.log(`✅ [WAITLIST EMAIL] API Key encontrada`);
    console.log(`📨 [WAITLIST EMAIL] Enviando a: ${email}`);

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Angeles Alonso <angeles@entremares.blog>',
        reply_to: 'angeles@entremares.blog',
        to: [email],
        subject: '⭐ Estás en la Lista Prioritaria - Entre Mares',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&display=swap" rel="stylesheet">
          </head>
          <body style="margin: 0; padding: 0; background-color: #0A1C26; font-family: 'Cormorant Garamond', Georgia, serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td align="center" style="padding: 40px 20px;">
                  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #071317; border: 1px solid #C5A46D; border-radius: 12px; overflow: hidden;">
                    
                    <!-- Header con badge especial -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #C5A46D 0%, #3A5C73 100%);">
                        <div style="text-align: center; padding: 40px 20px 30px;">
                          <div style="display: inline-block; background: rgba(247, 242, 238, 0.15); border: 2px solid #F4F2EE; border-radius: 50%; width: 80px; height: 80px; line-height: 76px; margin-bottom: 15px;">
                            <span style="font-size: 36px;">⭐</span>
                          </div>
                          <h1 style="color: #F4F2EE; font-size: 32px; margin: 0 0 10px 0; font-weight: 400; letter-spacing: 1px;">
                            Lista Prioritaria
                          </h1>
                          <div style="width: 60px; height: 2px; background-color: #F4F2EE; margin: 0 auto;"></div>
                        </div>
                      </td>
                    </tr>

                    <!-- Mensaje principal -->
                    <tr>
                      <td style="padding: 40px 40px 30px;">
                        <p style="font-size: 20px; line-height: 1.6; color: #F4F2EE; margin: 0 0 25px 0; text-align: center; font-style: italic;">
                          ¡Bienvenido/a al círculo VIP!
                        </p>
                        
                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          Gracias por unirte a la <strong style="color: #C5A46D;">Lista de Espera Prioritaria</strong> de Entre Mares. Has asegurado tu lugar entre los primeros en descubrir esta historia.
                        </p>

                        <!-- Box con beneficios -->
                        <div style="background: linear-gradient(135deg, #0A1C26 0%, #071317 100%); border: 2px solid #C5A46D; padding: 25px; margin: 0 0 30px 0; border-radius: 8px;">
                          <h3 style="color: #C5A46D; font-size: 18px; margin: 0 0 15px 0; text-align: center;">
                            Beneficios Exclusivos
                          </h3>
                          <ul style="color: #F4F2EE; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
                            <li style="margin-bottom: 10px;">🎁 <strong>Acceso anticipado</strong> a la pre-venta</li>
                            <li style="margin-bottom: 10px;">💰 <strong>Descuento especial</strong> de lanzamiento</li>
                            <li style="margin-bottom: 10px;">📚 <strong>Contenido exclusivo</strong> antes del lanzamiento</li>
                            <li style="margin-bottom: 0;">✉️ <strong>Notificación prioritaria</strong> cuando esté disponible</li>
                          </ul>
                        </div>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          Te avisaremos <strong style="color: #C5A46D;">24 horas antes</strong> del lanzamiento oficial del 28 de marzo de 2026. Mantené tus ojos en el horizonte...
                        </p>

                        <!-- Stats -->
                        <div style="text-align: center; background: rgba(58, 92, 115, 0.2); padding: 20px; border-radius: 8px; margin: 0 0 30px 0;">
                          <p style="color: #3A5C73; font-size: 13px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">
                            Personas en lista prioritaria
                          </p>
                          <p style="color: #C5A46D; font-size: 32px; font-weight: 600; margin: 0;">
                            ${waitlistCount.toLocaleString()}
                          </p>
                        </div>

                        <!-- CTA Button -->
                        <div style="text-align: center; margin: 35px 0;">
                          <a href="https://entremares.blog" style="display: inline-block; padding: 14px 32px; background-color: #C5A46D; color: #071317; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px;">
                            Volver al sitio
                          </a>
                        </div>
                      </td>
                    </tr>

                    <!-- Separador -->
                    <tr>
                      <td style="padding: 0 40px;">
                        <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #C5A46D 50%, transparent 100%);"></div>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="padding: 30px 40px;">
                        <p style="text-align: center; margin: 0 0 15px 0; color: #F4F2EE; font-size: 14px; line-height: 1.6;">
                          <em>— Angeles Alonso Saavedra</em>
                        </p>
                        <p style="text-align: center; margin: 10px 0 15px 0; font-size: 14px; line-height: 1.6;">
                          <a href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA==" style="color: #C5A46D; text-decoration: none; font-style: italic;">@thisisangeles</a>
                        </p>
                        <p style="text-align: center; margin: 0; color: #3A5C73; font-size: 13px; line-height: 1.5;">
                          Recibiste este email porque te uniste a la lista prioritaria de <strong>Entre Mares</strong>.<br>
                          El lanzamiento está más cerca de lo que imaginas.
                        </p>
                      </td>
                    </tr>

                    <!-- Wave decoration -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #071317 0%, #0A1C26 100%); height: 8px;">
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `,
      }),
    });

    const responseText = await emailResponse.text();
    console.log(`📨 [WAITLIST EMAIL] Resend response status: ${emailResponse.status}`);
    console.log(`📨 [WAITLIST EMAIL] Resend response body: ${responseText}`);

    let emailSent = false;
    let emailError = null;

    if (emailResponse.ok) {
      console.log(`✅ [WAITLIST EMAIL] Email enviado exitosamente a: ${email}`);
      emailSent = true;
      
      // Actualizar el registro
      waitlistEntry.emailSent = true;
      await kv.set(waitlistKey, waitlistEntry);
    } else {
      console.log(`❌ [WAITLIST EMAIL] Resend rechazó el email`);
      try {
        emailError = JSON.parse(responseText);
      } catch (e) {
        emailError = { raw: responseText };
      }
      
      console.log(`❌ [WAITLIST EMAIL] Detalles del error:`);
      console.log(`   - Status: ${emailResponse.status}`);
      console.log(`   - Error: ${JSON.stringify(emailError)}`);
    }

    console.log(`🎯 [WAITLIST] ======================================== FIN`);

    return c.json({
      message: emailSent 
        ? '¡Te uniste a la lista prioritaria! Revisa tu email' 
        : 'Te uniste a la lista (email pendiente)',
      emailSent,
      waitlistCount,
      position: waitlistCount,
      ...(emailError && {
        emailError,
      })
    });

  } catch (error) {
    console.log(`❌ [WAITLIST] Error: ${error}`);
    return c.json({ error: 'Error al procesar lista de espera', details: error.message }, 500);
  }
});

// Stats endpoint
app.get('/make-server-a978870c/stats', async (c) => {
  try {
    const subscribers = await kv.getByPrefix('subscriber:');
    return c.json({
      totalSubscribers: subscribers.length,
      subscribers: subscribers.map((s: any) => ({
        email: s.email,
        subscribedAt: s.subscribedAt,
        firstClueDelivered: s.firstClueDelivered || false,
      })),
    });
  } catch (error) {
    console.log(`❌ [STATS] Error: ${error}`);
    return c.json({ error: 'Error al obtener estadísticas', details: error.message }, 500);
  }
});

// Test Resend Direct - Para diagnosticar problemas con Resend
app.post('/make-server-a978870c/test-resend', async (c) => {
  try {
    console.log('🧪 [TEST-RESEND] ========================================');
    console.log('🧪 [TEST-RESEND] Iniciando test de Resend...');
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.log('❌ [TEST-RESEND] RESEND_API_KEY no encontrada');
      return c.json({
        success: false,
        error: 'RESEND_API_KEY no configurada',
        details: {
          envVarName: 'RESEND_API_KEY',
          configured: false,
        }
      }, 500);
    }

    console.log(`✅ [TEST-RESEND] API Key encontrada: ${resendApiKey.substring(0, 10)}...`);

    // Permitir email personalizado del body, o usar uno por defecto
    const body = await c.req.json().catch(() => ({}));
    const testEmail = body.email || 'delivered@resend.dev'; // Email de testing de Resend que siempre funciona
    
    console.log(`🧪 [TEST-RESEND] Enviando email de prueba a: ${testEmail}`);
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Angeles Alonso <angeles@entremares.blog>',
        to: [testEmail],
        subject: 'TEST - Entre Mares',
        text: 'Este es un email de prueba del sistema de debugging.',
        html: '<p>Este es un email de prueba del sistema de debugging.</p>',
      }),
    });

    const responseText = await response.text();
    console.log(`🧪 [TEST-RESEND] Resend response status: ${response.status}`);
    console.log(`🧪 [TEST-RESEND] Resend response body: ${responseText}`);

    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      responseData = { raw: responseText };
    }

    if (response.ok) {
      console.log('✅ [TEST-RESEND] Email enviado exitosamente');
      return c.json({
        success: true,
        message: 'Email enviado exitosamente',
        details: {
          apiKeyConfigured: true,
          apiKeyPrefix: resendApiKey.substring(0, 10) + '...',
          resendStatus: response.status,
          resendResponse: responseData,
          emailTo: testEmail,
        }
      });
    } else {
      console.log(`❌ [TEST-RESEND] Error de Resend: ${responseText}`);
      return c.json({
        success: false,
        error: 'Resend rechazó el envío',
        details: {
          apiKeyConfigured: true,
          apiKeyPrefix: resendApiKey.substring(0, 10) + '...',
          resendStatus: response.status,
          resendResponse: responseData,
          emailTo: testEmail,
          possibleCauses: [
            'API Key inválida o vencida',
            'Límite de envíos alcanzado',
            'Dominio no verificado (solo permite ciertos emails)',
            'Email bloqueado por Resend',
          ]
        }
      }, 500);
    }
  } catch (error) {
    console.log(`❌ [TEST-RESEND] Error: ${error}`);
    return c.json({
      success: false,
      error: 'Error al probar Resend',
      details: {
        errorMessage: error.message,
        errorType: error.name,
      }
    }, 500);
  }
});

// Delete subscriber - Para testing
app.post('/make-server-a978870c/delete-subscriber', async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    console.log(`🗑️ [DELETE] ========================================`);
    console.log(`🗑️ [DELETE] Solicitud de eliminación para: ${email}`);

    if (!email) {
      console.log(`❌ [DELETE] Email no proporcionado`);
      return c.json({ error: 'Email requerido' }, 400);
    }

    const subscriberKey = `subscriber:${email}`;
    
    // Verificar si existe antes de eliminar
    console.log(`🗑️ [DELETE] Verificando existencia: ${subscriberKey}`);
    const existing = await kv.get(subscriberKey);
    console.log(`🗑️ [DELETE] ¿Existe?: ${existing ? 'SÍ' : 'NO'}`);
    
    if (existing) {
      console.log(`🗑️ [DELETE] Datos actuales:`, JSON.stringify(existing));
    }

    // Eliminar
    console.log(`🗑️ [DELETE] Ejecutando kv.del("${subscriberKey}")...`);
    await kv.del(subscriberKey);
    console.log(`✅ [DELETE] Comando del ejecutado`);

    // Verificar que se eliminó
    console.log(`🗑️ [DELETE] Verificando eliminación...`);
    const afterDelete = await kv.get(subscriberKey);
    console.log(`🗑 [DELETE] Después de eliminar: ${afterDelete ? 'AÚN EXISTE ⚠️' : 'ELIMINADO ✓'}`);

    // También remover de la lista general (si existe)
    const allSubscribersKey = "subscribers:all";
    const allSubscribers = await kv.get(allSubscribersKey) || [];
    console.log(`🗑️ [DELETE] Lista general tiene ${allSubscribers.length} suscriptores`);
    
    const filtered = allSubscribers.filter((s: any) => s.email !== email);
    
    if (filtered.length < allSubscribers.length) {
      await kv.set(allSubscribersKey, filtered);
      console.log(`✅ [DELETE] Removido de lista general (${allSubscribers.length} → ${filtered.length})`);
    } else {
      console.log(`ℹ️ [DELETE] No estaba en lista general`);
    }

    console.log(`✅ [DELETE] Proceso completado para: ${email}`);
    console.log(`🗑️ [DELETE] ======================================== FIN`);

    return c.json({ 
      success: true, 
      message: 'Suscriptor eliminado',
      details: {
        email,
        wasInDatabase: !!existing,
        deletedSuccessfully: !afterDelete,
      }
    });
  } catch (error) {
    console.log(`❌ [DELETE] Error: ${error}`);
    console.log(`❌ [DELETE] Stack: ${error.stack}`);
    return c.json({ error: 'Error al eliminar', details: error.message }, 500);
  }
});

// Resend email - Reenviar email de bienvenida a suscriptor existente
app.post('/make-server-a978870c/resend-email', async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    console.log(`📧 [RESEND] ========================================`);
    console.log(`📧 [RESEND] Solicitud de reenvío para: ${email}`);

    if (!email || !email.includes('@')) {
      console.log(`❌ [RESEND] Email inválido: ${email}`);
      return c.json({ error: 'Email inválido' }, 400);
    }

    const subscriberKey = `subscriber:${email}`;
    const subscriber = await kv.get(subscriberKey);

    console.log(`📧 [RESEND] Verificando si existe: ${subscriberKey}`);
    console.log(`📧 [RESEND] Resultado: ${subscriber ? 'Existe' : 'No existe'}`);

    if (!subscriber) {
      console.log(`⚠️ [RESEND] Usuario NO suscrito: ${email}`);
      return c.json({ 
        error: 'Email no encontrado',
        message: 'Este email no está suscrito. Por favor, suscríbete primero.'
      }, 404);
    }

    // Enviar email
    console.log(`📨 [RESEND] Enviando email de bienvenida...`);
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.log(`⚠️ [RESEND] RESEND_API_KEY no configurada`);
      return c.json({ 
        error: 'API Key no configurada',
        message: 'No se puede enviar el email en este momento.'
      }, 500);
    }

    console.log(`✅ [RESEND] API Key encontrada`);
    console.log(`📨 [RESEND] Enviando a: ${email}`);

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Angeles Alonso <angeles@entremares.blog>',
        reply_to: 'angeles@entremares.blog',
        to: [email],
        subject: '🌊 La primera pista - Entre Mares', // RESEND
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&display=swap" rel="stylesheet">
          </head>
          <body style="margin: 0; padding: 0; background-color: #0A1C26; font-family: 'Cormorant Garamond', Georgia, serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td align="center" style="padding: 40px 20px;">
                  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #071317; border: 1px solid #3A5C73; border-radius: 12px; overflow: hidden;">
                    
                    <!-- Header con ola decorativa -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #0A1C26 0%, #071317 100%);">
                        <div style="text-align: center; padding: 40px 20px 30px;">
                          <h1 style="color: #C5A46D; font-size: 36px; margin: 0 0 10px 0; font-weight: 400; letter-spacing: 1px;">
                            Entre Mares
                          </h1>
                          <div style="width: 60px; height: 2px; background-color: #C5A46D; margin: 0 auto;"></div>
                        </div>
                      </td>
                    </tr>

                    <!-- Mensaje principal -->
                    <tr>
                      <td style="padding: 40px 40px 30px;">
                        <p style="font-size: 20px; line-height: 1.6; color: #F4F2EE; margin: 0 0 25px 0; text-align: center; font-style: italic;">
                          Bienvenido/a al misterio.
                        </p>
                        
                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          El mar nunca olvida. Guarda secretos en su profundidad, historias que el tiempo enterró bajo las olas. Y ahora, una de esas historias está lista para emerger.
                        </p>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 30px 0;">
                          Has dado el primer paso. Esta es tu primera pista:
                        </p>

                        <!-- Caja de pista misteriosa -->
                        <div style="background: linear-gradient(135deg, #0A1C26 0%, #071317 100%); border-left: 4px solid #C5A46D; padding: 25px; margin: 0 0 30px 0; border-radius: 4px;">
                          <p style="font-size: 18px; font-style: italic; color: #3A5C73; margin: 0; line-height: 1.7; text-align: center;">
                            A veces sanar no significa amarte incondicionalmente, sino aceptar que transitás el mundo hecho pedazos y aun así no detenés tu andar.
                          </p>
                        </div>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 25px 0;">
                          Esta frase esconde más de lo que parece. Guardala bien. Cuando el libro salga a la luz el <strong style="color: #C5A46D;">28 de marzo de 2026</strong>, comprenderás su verdadero significado.
                        </p>

                        <p style="font-size: 16px; line-height: 1.8; color: #F4F2EE; margin: 0 0 30px 0;">
                          Mientras tanto, más pistas llegarán a tu correo. El misterio apenas comienza...
                        </p>

                        <!-- CTA Button -->
                        <div style="text-align: center; margin: 35px 0;">
                          <a href="https://entremares.blog" style="display: inline-block; padding: 14px 32px; background-color: #C5A46D; color: #071317; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600; letter-spacing: 0.5px;">
                            Explorar la galería secreta
                          </a>
                        </div>
                      </td>
                    </tr>

                    <!-- Separador -->
                    <tr>
                      <td style="padding: 0 40px;">
                        <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #3A5C73 50%, transparent 100%);"></div>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="padding: 30px 40px;">
                        <p style="text-align: center; margin: 0 0 15px 0; color: #F4F2EE; font-size: 14px; line-height: 1.6;">
                          <em>— Angeles Alonso Saavedra</em>
                        </p>
                        <p style="text-align: center; margin: 10px 0 15px 0; font-size: 14px; line-height: 1.6;">
                          <a href="https://www.instagram.com/thisisangeles?igsh=MWN6ZWVoZjFpbzJ4dA==" style="color: #C5A46D; text-decoration: none; font-style: italic;">@thisisangeles</a>
                        </p>
                        <p style="text-align: center; margin: 0; color: #3A5C73; font-size: 13px; line-height: 1.5;">
                          Recibiste este email porque te uniste a la lista de espera de <strong>Entre Mares</strong>.<br>
                          Las olas traerán más pistas antes del lanzamiento.
                        </p>
                      </td>
                    </tr>

                    <!-- Wave decoration -->
                    <tr>
                      <td style="padding: 0; background: linear-gradient(180deg, #071317 0%, #0A1C26 100%); height: 8px;">
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          `,
      }),
    });

    const responseText = await emailResponse.text();
    console.log(`📨 [RESEND] Resend response status: ${emailResponse.status}`);
    console.log(`📨 [RESEND] Resend response body: ${responseText}`);

    if (emailResponse.ok) {
      console.log(`✅ [RESEND] Email reenviado exitosamente a: ${email}`);
      console.log(`📧 [RESEND] ======================================== FIN`);
      
      return c.json({
        success: true,
        message: 'Email reenviado exitosamente! Revisa tu bandeja de entrada (y spam).',
        emailSent: true
      });
    } else {
      console.log(`❌ [RESEND] Error al reenviar email`);
      
      let emailError;
      try {
        emailError = JSON.parse(responseText);
      } catch (e) {
        emailError = { raw: responseText };
      }
      
      console.log(`❌ [RESEND] Detalles del error:`, JSON.stringify(emailError));
      console.log(`📧 [RESEND] ======================================== FIN`);
      
      return c.json({
        success: false,
        error: 'Error al enviar email',
        details: emailError,
        message: 'No se pudo enviar el email. Por favor, intenta más tarde.'
      }, 500);
    }

  } catch (error) {
    console.log(`❌ [RESEND] Error: ${error}`);
    console.log(`❌ [RESEND] Stack: ${error.stack}`);
    return c.json({ error: 'Error al reenviar email', details: error.message }, 500);
  }
});

Deno.serve(app.fetch);