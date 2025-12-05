import { Router } from 'express';
import { getProfessionals, getProfessionalById } from '../controllers/professionalController.js';

const router = Router();

router.get('/', getProfessionals); // ?q=plomero&lat=-34...
router.get('/:id', getProfessionalById);

export default router;