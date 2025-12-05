/**
 * Servicio de Notificaciones (Migrado a TypeScript)
 * Gestiona la creación de notificaciones en DB y el envío de Push/Email.
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore - Ignoramos tipos de servicios que siguen en JS
import { sendPushNotification } from './pushNotificationService.js';
// Tipos de notificaciones permitidos (Enum simulado)
export const NOTIFICATION_TYPES = {
    NUEVO_MENSAJE: 'nuevo_mensaje',
    SERVICIO_AGENDADO: 'servicio_agendado',
    SERVICIO_ACTUALIZADO: 'servicio_actualizado',
    COTIZACION: 'cotizacion',
    PAGO: 'pago',
    SISTEMA: 'sistema'
};
/**
 * Crea una notificación en la base de datos y envía Push/Email si corresponde
 */
export const createNotification = async (userId, type, message, metadata = {}) => {
    try {
        // 1. Guardar en Base de Datos (Persistencia)
        const notification = await prisma.notificaciones.create({
            data: {
                usuario_id: userId,
                tipo: type,
                mensaje: message,
                esta_leido: false,
                // Si tu schema soporta metadata JSON, descomenta esto:
                // metadata: JSON.stringify(metadata) 
            }
        });
        // 2. Enviar Notificación Push (FCM)
        // Envolvemos en try/catch para que si falla el push, no rompa la lógica principal
        try {
            if (userId) {
                await sendPushNotification(userId, 'Changánet', message, {
                    type,
                    ...metadata
                });
            }
        }
        catch (pushError) {
            console.warn(`⚠️ No se pudo enviar push a ${userId}:`, pushError);
        }
        // 3. Enviar Email (Opcional, según criticidad)
        // Solo para eventos importantes
        if (type === NOTIFICATION_TYPES.SERVICIO_AGENDADO || type === NOTIFICATION_TYPES.PAGO) {
            try {
                const user = await prisma.usuarios.findUnique({ where: { id: userId } });
                if (user && user.email) {
                    // Aquí llamarías a sendNotificationEmail del emailService si fuera necesario
                    // await sendEmail(user.email, "Nueva Notificación", message);
                }
            }
            catch (emailError) {
                console.warn(`⚠️ No se pudo enviar email a ${userId}`);
            }
        }
        return notification;
    }
    catch (error) {
        console.error('❌ Error creando notificación:', error);
        // No lanzamos error para no interrumpir el flujo del usuario (ej: que no falle el agendar servicio si falla la noti)
        return null;
    }
};
// Alias para mantener compatibilidad si algún archivo viejo usa 'sendNotification'
export const sendNotification = createNotification;
/**
 * Obtener notificaciones de un usuario
 */
export const getUserNotifications = async (userId, limit = 20) => {
    try {
        return await prisma.notificaciones.findMany({
            where: { usuario_id: userId },
            orderBy: { creado_en: 'desc' },
            take: limit
        });
    }
    catch (error) {
        console.error('Error obteniendo notificaciones:', error);
        return [];
    }
};
/**
 * Marcar notificación como leída
 */
export const markAsRead = async (notificationId) => {
    try {
        return await prisma.notificaciones.update({
            where: { id: notificationId },
            data: { esta_leido: true }
        });
    }
    catch (error) {
        console.error('Error marcando notificación:', error);
        throw error;
    }
};
/**
 * Marcar todas como leídas
 */
export const markAllAsRead = async (userId) => {
    try {
        return await prisma.notificaciones.updateMany({
            where: { usuario_id: userId, esta_leido: false },
            data: { esta_leido: true }
        });
    }
    catch (error) {
        console.error('Error marcando todas como leídas:', error);
        throw error;
    }
};
