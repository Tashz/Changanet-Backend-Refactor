import { Router } from 'express';
import passport from 'passport'; // Importamos passport directamente
import { RateLimiterMemory } from 'rate-limiter-flexible';

// Configuración de Passport (asegura que se ejecute el archivo)
import '../config/passport.js'; 

import { authenticateToken } from '../middleware/authenticate.js';
import { 
  register, 
  login, 
  googleCallback, 
  googleAuthFromClient, // Renombrado para claridad
  registerProfessional, 
  getCurrentUser, 
  verifyEmail, 
  forgotPassword, 
  resetPassword 
} from '../controllers/authController.js';

const router = Router();

// --- RATE LIMITERS (Protección contra fuerza bruta) ---
const loginLimiter = new RateLimiterMemory({ points: 5, duration: 900, blockDuration: 1800 }); // 5 intentos cada 15 min
const registerLimiter = new RateLimiterMemory({ points: 3, duration: 3600 }); // 3 cuentas por hora por IP

// Middleware simple para aplicar los limiters
const limit = (limiter: RateLimiterMemory) => async (req: any, res: any, next: any) => {
  try {
    await limiter.consume(req.ip);
    next();
  } catch (rej) {
    res.status(429).json({ error: 'Demasiados intentos. Intenta más tarde.' });
  }
};

// --- RUTAS PÚBLICAS ---

// Registro
router.post('/register', limit(registerLimiter), register);
router.post('/register-professional', limit(registerLimiter), registerProfessional);

// Login (Email/Pass)
router.post('/login', limit(loginLimiter), login);

// Login (Google - Flujo Cliente/Mobile) -> Recibe { uid, email } en el body
router.post('/google-client', googleAuthFromClient);

// Login (Google - Flujo Web Clásico con Redirección)
// 1. Inicia el viaje a Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
// 2. Google te devuelve aquí
router.get('/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login?error=failed', session: false }),
  googleCallback
);

// Gestión de Password y Email
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify-email', verifyEmail); // GET porque suele ser un link en un email

// --- RUTAS PROTEGIDAS ---
router.get('/me', authenticateToken, getCurrentUser);

export default router;