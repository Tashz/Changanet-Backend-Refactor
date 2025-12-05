import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    // 1. Extracción del Token
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN_AQUI"

    if (!token) {
        return res.status(401).json({
            error: 'Autenticación requerida',
            message: 'No se proporcionó un token de acceso'
        });
    }

    // 2. Verificación Criptográfica
    jwt.verify(token, process.env.JWT_SECRET as string, async (err: any, decoded: any) => {
        if (err) {
            const message = err.name === 'TokenExpiredError'
                ? 'Tu sesión ha expirado'
                : 'Token inválido';
            return res.status(403).json({ error: 'Acceso denegado', message });
        }

        try {
            // 3. Verificación en Base de Datos (Seguridad extra)
            // Buscamos si el usuario existe y no está bloqueado
            const user = await prisma.usuarios.findUnique({
                where: { id: decoded.userId },
                select: {
                    id: true,
                    email: true,
                    nombre: true,
                    rol: true,
                    esta_verificado: true,
                    bloqueado: true,
                    google_id: true,
                    url_foto_perfil: true
                }
            });

            if (!user) return res.sendStatus(403);

            if (user.bloqueado) {
                return res.status(403).json({ error: 'Cuenta suspendida', message: 'Contacta a soporte.' });
            }

            // 4. Inyección del Usuario en la Request
            req.user = user as any;
            next();

        } catch (dbError) {
            console.error('Auth Middleware Error:', dbError);
            return res.status(500).json({ error: 'Error interno de autenticación' });
        }
    });
};
