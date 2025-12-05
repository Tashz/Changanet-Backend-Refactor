import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/authenticate.js';
import { createReview, getReviewsByProfessional, getReviewStats, checkReviewEligibility } from '../controllers/reviewController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/professional/:professionalId', getReviewsByProfessional);
router.get('/professional/:professionalId/stats', getReviewStats);

router.use(authenticateToken);
router.post('/', upload.single('url_foto'), createReview);
router.get('/check/:servicioId', checkReviewEligibility);

export default router;