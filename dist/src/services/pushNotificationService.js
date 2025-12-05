/**
 * Servicio de Notificaciones Push (Corregido para Build)
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore 
import { sendPushNotification as sendFCMPush, sendMulticastPushNotification as sendMulticastFCM } from '../config/firebaseAdmin.js';
// ... (La función sendPushNotification déjala igual, el error estaba en la siguiente) ...
export const sendPushNotification = async (userId, title, body, data = {}) => {
    try {
        const user = await prisma.usuarios.findUnique({
            where: { id: userId },
            select: { fcm_token: true, nombre: true }
        });
        if (!user?.fcm_token) {
            return { success: false, reason: 'no_token' };
        }
        if (typeof sendFCMPush !== 'function') {
            return { success: false, reason: 'firebase_not_init' };
        }
        const result = await sendFCMPush(user.fcm_token, title, body, {
            userId,
            timestamp: new Date().toISOString(),
            ...data
        });
        // Validación extra para el build
        if (!result)
            return { success: false, reason: 'send_failed' };
        console.log(`📱 Push enviada a ${user.nombre}`);
        return { success: true, messageId: result };
    }
    catch (error) {
        console.error('Error envío push:', error.message);
        return { success: false, error: error.message };
    }
};
/**
 * Envío masivo de notificaciones push (CORREGIDA)
 */
export const sendMulticastPushNotification = async (userIds, title, body, data = {}) => {
    try {
        const users = await prisma.usuarios.findMany({
            where: {
                id: { in: userIds },
                fcm_token: { not: null }
            },
            select: { fcm_token: true }
        });
        if (users.length === 0)
            return { success: false, reason: 'no_tokens' };
        const tokens = users.map((u) => u.fcm_token).filter((t) => t !== null);
        if (typeof sendMulticastFCM !== 'function') {
            console.warn("⚠️ Firebase Admin no inicializado. Push masivo omitido.");
            return { success: false };
        }
        const result = await sendMulticastFCM(tokens, title, body, {
            timestamp: new Date().toISOString(),
            ...data
        });
        // 👇 CORRECCIÓN AQUÍ: Verificamos si result existe antes de leer sus propiedades
        if (!result) {
            return { success: false, reason: 'firebase_send_failed' };
        }
        return {
            success: true,
            successCount: result.successCount,
            failureCount: result.failureCount
        };
    }
    catch (error) {
        console.error('Error push masivo:', error.message);
        throw error;
    }
};
// ... (El resto de las funciones registerFCMToken y unregisterFCMToken déjalas igual) ...
export const registerFCMToken = async (userId, token) => {
    try {
        await prisma.usuarios.update({
            where: { id: userId },
            data: { fcm_token: token }
        });
        return { success: true };
    }
    catch (error) {
        console.error('Error registrando token FCM:', error);
        throw error;
    }
};
export const unregisterFCMToken = async (userId) => {
    try {
        await prisma.usuarios.update({
            where: { id: userId },
            data: { fcm_token: null }
        });
        return { success: true };
    }
    catch (error) {
        console.error('Error eliminando token FCM:', error);
        throw error;
    }
};
