/**
 * Rutas de Servicios (Migrado a TypeScript)
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { 
    scheduleService, 
    getClientServices, 
    getProfessionalServices, 
    updateServiceStatus, 
    toggleUrgentService 
} from '../controllers/serviceController.js';

const router = Router();

// Middleware global de autenticación para estas rutas
router.use(authenticateToken);

// Rutas
router.post('/', scheduleService);
router.get('/client', getClientServices);
router.get('/professional', getProfessionalServices);
router.put('/:serviceId/status', updateServiceStatus);
router.put('/:serviceId/urgent', toggleUrgentService);

export default router;