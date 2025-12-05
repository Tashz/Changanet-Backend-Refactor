/**
 * Servicio de Sentry (Corregido para v10+)
 * Monitoreo de errores y rendimiento.
 */

import * as Sentry from '@sentry/node';
// Eliminamos imports viejos que no existen en v10 o se manejan distinto
import { Request, Response, NextFunction } from 'express';

export const initializeSentry = () => {
  // En v10, la inicialización real ocurre en 'instrument.ts'.
  // Esta función queda como placeholder o para configuraciones runtime adicionales si fueran necesarias.
  if (!process.env.SENTRY_DSN) {
    console.warn('⚠️ SENTRY_DSN no configurado.');
  } else {
    console.log('✅ Sentry activo (Configurado en instrument.ts)');
  }
};

// --- Middlewares (Shims para compatibilidad) ---
// En Sentry v10, la instrumentación es automática vía OpenTelemetry.
// Dejamos estas funciones como "passthrough" para no romper imports en server.ts

export const sentryRequestHandler = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    next(); 
  };
};

export const sentryTracingHandler = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
};

export const sentryErrorHandler = () => {
  // En v10, se usa Sentry.setupExpressErrorHandler(app) en server.ts
  // Retornamos un middleware de error estándar que solo pasa el error
  return (err: any, req: Request, res: Response, next: NextFunction) => {
    next(err);
  };
};

// --- Funciones de Utilidad ---

export const captureException = (error: any, context: any = {}) => {
  if (!process.env.SENTRY_DSN) return; 
  Sentry.captureException(error, { extra: context });
};

export const captureMessage = (message: string, level: any = 'info', context: any = {}) => {
  if (!process.env.SENTRY_DSN) return;
  Sentry.captureMessage(message, { level, extra: context });
};