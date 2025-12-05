/**
 * Rutas de Contacto (Migrado a TypeScript)
 */

import { Router } from 'express';
import { sendMessage } from '../controllers/contactController.js';

const router = Router();

// POST /api/contact - Público
router.post('/', sendMessage);

export default router;