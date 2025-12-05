/**
 * Controlador de Notificaciones (Nuevo en TypeScript)
 * Permite al usuario leer y gestionar sus alertas.
 */

import { Request, Response } from 'express';
// @ts-ignore
import { getUserNotifications, markAsRead, markAllAsRead } from '../services/notificationService.js';

interface AuthRequest extends Request {
  user?: any;
}

/**
 * GET / - Obtener mis notificaciones
 */
export const getMyNotifications = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const notifications = await getUserNotifications(userId);
    res.json(notifications);
  } catch (error) {
    console.error('Error obteniendo notificaciones:', error);
    res.status(500).json({ error: 'Error al cargar notificaciones' });
  }
};

/**
 * PUT /:id/read - Marcar una como leída
 */
export const markOneRead = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await markAsRead(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error al marcar como leída' });
  }
};

/**
 * PUT /read-all - Marcar todas como leídas
 */
export const markAllRead = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    await markAllAsRead(userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error al marcar todas' });
  }
};