/**
 * Rutas de Chat Unificadas (Migrado a TypeScript)
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { 
    openOrCreateConversation, 
    getUserConversations, 
    getMessageHistory, 
    sendMessage, 
    markAsRead 
} from '../controllers/chatController.js';

const router = Router();

router.use(authenticateToken);

// Iniciar/Buscar conversación
router.post('/conversation', openOrCreateConversation);

// Listar mis conversaciones (Inbox)
router.get('/conversations', getUserConversations);

// Ver historial con alguien
router.get('/history/:targetUserId', getMessageHistory);

// Enviar mensaje (REST)
router.post('/message', sendMessage);

// Marcar leídos
router.put('/read', markAsRead);

export default router;