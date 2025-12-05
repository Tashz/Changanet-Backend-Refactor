/**
 * Servicio de Sentry (Corregido para v10+)
 * Monitoreo de errores y rendimiento.
 */
import * as Sentry from '@sentry/node';
export const initializeSentry = () => {
    // En v10, la inicialización real ocurre en 'instrument.ts'.
    // Esta función queda como placeholder o para configuraciones runtime adicionales si fueran necesarias.
    if (!process.env.SENTRY_DSN) {
        console.warn('⚠️ SENTRY_DSN no configurado.');
    }
    else {
        console.log('✅ Sentry activo (Configurado en instrument.ts)');
    }
};
// --- Middlewares (Shims para compatibilidad) ---
// En Sentry v10, la instrumentación es automática vía OpenTelemetry.
// Dejamos estas funciones como "passthrough" para no romper imports en server.ts
export const sentryRequestHandler = () => {
    return (req, res, next) => {
        next();
    };
};
export const sentryTracingHandler = () => {
    return (req, res, next) => {
        next();
    };
};
export const sentryErrorHandler = () => {
    // En v10, se usa Sentry.setupExpressErrorHandler(app) en server.ts
    // Retornamos un middleware de error estándar que solo pasa el error
    return (err, req, res, next) => {
        next(err);
    };
};
// --- Funciones de Utilidad ---
export const captureException = (error, context = {}) => {
    if (!process.env.SENTRY_DSN)
        return;
    Sentry.captureException(error, { extra: context });
};
export const captureMessage = (message, level = 'info', context = {}) => {
    if (!process.env.SENTRY_DSN)
        return;
    Sentry.captureMessage(message, { level, extra: context });
};
