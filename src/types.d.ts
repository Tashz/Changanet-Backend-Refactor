import { Request } from 'express';

// Definiciones de módulos sin tipos
declare module 'cloudinary';
declare module 'winston-daily-rotate-file';

// Extensión global de Express
declare global {
  namespace Express {
    // Definimos qué forma tiene SIEMPRE un usuario en tu app
    interface User {
      id: string;
      email: string;
      name: string | null;
      role: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN'; // Usamos los ENUMs que pondremos en Prisma
      isVerified: boolean;
      googleId?: string | null;
      profilePictureUrl?: string | null;
    }

    interface Request {
      user?: User;
    }
  }
}