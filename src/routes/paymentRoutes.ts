/**
 * Rutas de Pagos
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { createPreference, releaseFunds, webhook } from '../controllers/paymentController.js';

const router = Router();

// Webhook (PÚBLICO - MercadoPago lo llama desde fuera)
router.post('/webhook', webhook);

// Rutas protegidas
router.use(authenticateToken);
router.post('/create-preference', createPreference);
router.post('/release-funds', releaseFunds);

export default router;