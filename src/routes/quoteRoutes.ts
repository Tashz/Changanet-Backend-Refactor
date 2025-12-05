/**
 * Rutas de Cotizaciones (Migrado a TypeScript)
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { createQuote, getClientQuotes, replyToQuote, acceptQuote } from '../controllers/quoteController.js';

const router = Router();

router.use(authenticateToken);

// Cliente: Crear solicitud
router.post('/', createQuote);

// Cliente: Ver mis solicitudes y respuestas
router.get('/my-quotes', getClientQuotes);

// Cliente: Aceptar una oferta específica
router.post('/accept/:responseId', acceptQuote);

// Profesional: Responder a una solicitud (Enviar presupuesto)
router.post('/:quoteId/reply', replyToQuote);

export default router;