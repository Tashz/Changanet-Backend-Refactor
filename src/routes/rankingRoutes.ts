import { Router } from 'express';
import { getProfessionalsRanking, getTopBySpecialty, getProfessionalRanking } from '../controllers/rankingController.js';

const router = Router();

router.get('/professionals', getProfessionalsRanking);
router.get('/professionals/:professionalId', getProfessionalRanking);
router.get('/specialty/:specialty', getTopBySpecialty);

export default router;