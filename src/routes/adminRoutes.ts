/**
 * Rutas de Administración (Migrado a TypeScript)
 */

import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken } from '../middleware/authenticate.js';
import * as adminController from '../controllers/adminController.js';

const router = Router();

// Middleware de Admin
const requireAdmin = (req: any, res: Response, next: NextFunction) => {
  if (req.user?.rol !== 'admin') {
    return res.status(403).json({ success: false, error: 'Acceso denegado' });
  }
  next();
};

// Protección Global
router.use(authenticateToken);
router.use(requireAdmin);

// Rutas
router.get('/verifications/pending', adminController.getPendingVerifications);
router.post('/verifications/:requestId/approve', adminController.approveVerification);
router.post('/verifications/:requestId/reject', adminController.rejectVerification);

router.get('/stats', adminController.getSystemStats);

router.get('/users', adminController.getUsersList);
router.put('/users/:userId/block', adminController.toggleUserBlock);

router.post('/payments/:paymentId/release-funds', adminController.manualReleaseFunds);

export default router;