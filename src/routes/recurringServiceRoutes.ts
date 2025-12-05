import { Router } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import { createRecurringService, getUserRecurringServices, cancelRecurringService, generateRecurringServices } from '../controllers/recurringServiceController.js';

const router = Router();
router.use(authenticateToken);

router.post('/', createRecurringService);
router.get('/', getUserRecurringServices);
router.delete('/:recurringId', cancelRecurringService);
router.post('/generate-services', generateRecurringServices);

export default router;