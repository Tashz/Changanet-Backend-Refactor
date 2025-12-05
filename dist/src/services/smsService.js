/**
 * Servicio de SMS (Migrado a TypeScript)
 * Envío de mensajes transaccionales con Twilio.
 */
import twilio from 'twilio';
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
let client = null;
if (accountSid && authToken && twilioPhoneNumber) {
    client = twilio(accountSid, authToken);
    console.log('✅ Twilio configurado correctamente');
}
else {
    console.warn('⚠️ Twilio no configurado. Los SMS se simularán en consola.');
}
/**
 * Valida formato E.164 (+54...)
 */
export const isValidE164 = (phoneNumber) => {
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    return e164Regex.test(phoneNumber);
};
/**
 * Envía un SMS (Real o Simulado)
 */
export const sendSMS = async (to, message) => {
    // Validación de formato
    if (!isValidE164(to)) {
        console.error(`❌ Número inválido para SMS: ${to}`);
        return { success: false, error: 'Formato inválido' };
    }
    // Modo Simulación (Si falta config)
    if (!client) {
        console.log(`📱 [SMS SIMULADO] Para: ${to} | Mensaje: "${message}"`);
        return { success: true, simulated: true };
    }
    try {
        const result = await client.messages.create({
            body: message,
            from: twilioPhoneNumber,
            to: to
        });
        console.log(`✅ SMS enviado a ${to}. SID: ${result.sid}`);
        return { success: true, sid: result.sid };
    }
    catch (error) {
        console.error(`❌ Error Twilio: ${error.message}`);
        return { success: false, error: error.message };
    }
};
