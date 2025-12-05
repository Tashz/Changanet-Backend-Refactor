import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/authenticate.js';
import { getMe, updateMe } from '../controllers/profileController.js';
const router = Router();
// Configuración Multer (Memoria para subir luego a Cloudinary/Firebase)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/'))
            cb(null, true);
        else
            cb(new Error('Solo imágenes permitidas'));
    }
});
// Rutas
router.get('/', authenticateToken, getMe);
// PUT acepta multipart/form-data para subir foto y datos a la vez
router.put('/', authenticateToken, upload.single('photo'), updateMe);
export default router;
