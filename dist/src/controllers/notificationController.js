/**
 * Controlador de Notificaciones (Nuevo en TypeScript)
 * Permite al usuario leer y gestionar sus alertas.
 */
// @ts-ignore
import { getUserNotifications, markAsRead, markAllAsRead } from '../services/notificationService.js';
/**
 * GET / - Obtener mis notificaciones
 */
export const getMyNotifications = async (req, res) => {
    const userId = req.user?.id;
    try {
        const notifications = await getUserNotifications(userId);
        res.json(notifications);
    }
    catch (error) {
        console.error('Error obteniendo notificaciones:', error);
        res.status(500).json({ error: 'Error al cargar notificaciones' });
    }
};
/**
 * PUT /:id/read - Marcar una como leída
 */
export const markOneRead = async (req, res) => {
    const { id } = req.params;
    try {
        await markAsRead(id);
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Error al marcar como leída' });
    }
};
/**
 * PUT /read-all - Marcar todas como leídas
 */
export const markAllRead = async (req, res) => {
    const userId = req.user?.id;
    try {
        await markAllAsRead(userId);
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Error al marcar todas' });
    }
};
