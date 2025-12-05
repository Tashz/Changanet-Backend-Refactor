/**
 * Rutas de Disponibilidad (Migrado a TypeScript)
 */

import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { 
    createAvailability, 
    getAvailability, 
    updateAvailability, 
    deleteAvailability, 
    bookAvailability, 
    cancelBooking 
} from '../controllers/availabilityController.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createAvailability);
router.get('/:professionalId', getAvailability);
router.put('/:slotId', updateAvailability);
router.post('/:slotId/book', bookAvailability);
router.delete('/:slotId/cancel', cancelBooking);
router.delete('/:slotId', deleteAvailability);

export default router;