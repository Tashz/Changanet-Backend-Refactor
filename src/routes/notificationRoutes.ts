/**
 * Rutas de Notificaciones (TypeScript)
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { getMyNotifications, markOneRead, markAllRead } from '../controllers/notificationController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getMyNotifications);          // Para la lista de la campanita
router.put('/:id/read', markOneRead);         // Al hacer click en una
router.put('/read-all', markAllRead);         // Botón "Marcar todo como leído"

export default router;