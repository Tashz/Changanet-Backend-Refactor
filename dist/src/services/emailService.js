/**
 * Servicio de Email (Migrado a TypeScript)
 * Gestiona el envío de correos transaccionales usando SendGrid.
 */
import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';
// Aseguramos que las variables de entorno estén cargadas
dotenv.config();
// Inicializamos la API Key si existe
if (process.env.SENDGRID_API_KEY) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}
else {
    console.warn("⚠️ SENDGRID_API_KEY no configurada. Los emails no se enviarán realmente.");
}
// --- Funciones Exportadas ---
/**
 * Envía un email genérico usando SendGrid
 */
export const sendEmail = async (to, subject, html) => {
    // Validación de seguridad: Si no hay API Key, simulamos el envío
    if (!process.env.SENDGRID_API_KEY) {
        console.log(`📨 [SIMULACIÓN] Email para ${to}: "${subject}"`);
        return;
    }
    const msg = {
        to: to,
        from: {
            email: process.env.FROM_EMAIL || 'noreply@changanet.com.ar', // Fallback de seguridad
            name: 'Changánet'
        },
        subject: subject,
        html: html,
    };
    try {
        await sgMail.send(msg);
        console.log(`✅ Email enviado exitosamente a ${to}`);
    }
    catch (error) {
        console.error('❌ Error al enviar email:', error);
        if (error.response) {
            console.error('Detalles del error:', error.response.body);
        }
        // No lanzamos el error para no romper el flujo del usuario (ej: registro exitoso aunque falle email)
    }
};
/**
 * Envía un mensaje de contacto al equipo de soporte
 */
export const sendContactMessage = async (contactData) => {
    const { name, email, subject, message } = contactData;
    // Email para el equipo de soporte
    const supportSubject = `Nuevo mensaje de contacto: ${subject}`;
    const supportHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #E30613; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Nuevo Mensaje de Contacto</h1>
      </div>
      <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-bottom: 20px;">Detalles del mensaje:</h2>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <p style="margin: 5px 0;"><strong>Nombre:</strong> ${name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 5px 0;"><strong>Asunto:</strong> ${subject}</p>
        </div>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <h3 style="margin-top: 0; color: #333;">Mensaje:</h3>
          <p style="color: #666; line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        <p style="color: #666; font-size: 12px; text-align: center;">
          Este mensaje fue enviado desde el formulario de contacto de Changánet.
        </p>
      </div>
    </div>
  `;
    // Enviar email al soporte (llamada interna)
    await sendEmail('soporte@changanet.com.ar', supportSubject, supportHtml);
};
/**
 * Envía email de bienvenida al newsletter
 */
export const sendNewsletterWelcomeEmail = async (email) => {
    const subject = '¡Bienvenido al newsletter de Changánet!';
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #E30613; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">¡Bienvenido a Changánet!</h1>
      </div>
      <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-bottom: 20px;">¡Gracias por suscribirte!</h2>
        <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
          Te mantendremos informado sobre las últimas novedades, ofertas exclusivas y consejos útiles para encontrar los mejores servicios.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/"
             style="background-color: #E30613; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            Explorar Servicios
          </a>
        </div>
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
};
/**
 * Sistema centralizado de notificaciones por email
 */
export const sendNotificationEmail = async (email, type, message, userName) => {
    let subject = 'Notificación de Changánet';
    let title = 'Notificación';
    let ctaLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/mi-cuenta`;
    let ctaText = 'Ver detalles';
    // Configuración según el tipo
    switch (type) {
        case 'bienvenida':
            subject = '¡Bienvenido a Changánet!';
            title = '¡Bienvenido a Changánet!';
            ctaLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/`;
            ctaText = 'Explorar Servicios';
            break;
        case 'cotizacion':
            subject = 'Nueva solicitud de presupuesto - Changánet';
            title = 'Nueva Solicitud de Presupuesto';
            break;
        case 'mensaje':
            subject = 'Nuevo mensaje en Changánet';
            title = 'Nuevo Mensaje';
            ctaLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/mensajes`;
            ctaText = 'Ver mensaje';
            break;
        case 'turno_agendado':
            subject = 'Servicio agendado - Changánet';
            title = 'Servicio Agendado';
            break;
        case 'resena_recibida':
            subject = 'Nueva reseña recibida - Changánet';
            title = 'Nueva Reseña';
            break;
        case 'pago_liberado':
            subject = 'Pago liberado - Changánet';
            title = 'Pago Liberado';
            break;
        case 'verificacion_aprobada':
            subject = 'Verificación aprobada - Changánet';
            title = 'Verificación Aprobada';
            break;
    }
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #E30613; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">${title}</h1>
      </div>
      <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-bottom: 20px;">¡Hola, ${userName}!</h2>
        <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
          ${message}
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${ctaLink}"
             style="background-color: #E30613; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            ${ctaText}
          </a>
        </div>
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
};
/**
 * Envía email de recuperación de contraseña
 */
export const sendPasswordResetEmail = async (email, resetToken) => {
    const subject = 'Recupera tu contraseña - Changánet';
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #E30613; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Recupera tu contraseña</h1>
      </div>
      <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-bottom: 20px;">¿Olvidaste tu contraseña?</h2>
        <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
          Haz clic en el botón de abajo para crear una nueva contraseña.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}"
             style="background-color: #E30613; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            Restablecer contraseña
          </a>
        </div>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">
           Si no funciona, copia este link: ${resetUrl}
        </p>
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
};
/**
 * Envía email de verificación de cuenta
 */
export const sendVerificationEmail = async (email, verificationToken) => {
    const subject = 'Verifica tu cuenta - Changánet';
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #E30613; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Verifica tu cuenta</h1>
      </div>
      <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-bottom: 20px;">¡Bienvenido a Changánet!</h2>
        <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
          Gracias por registrarte. Verifica tu dirección de email para continuar.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}"
             style="background-color: #E30613; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            Verificar mi cuenta
          </a>
        </div>
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
};
