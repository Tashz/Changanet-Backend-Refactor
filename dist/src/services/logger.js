/**
 * Servicio de Logging Estructurado (Versión Definitiva)
 */
import winston from 'winston';
import path from 'path';
import fs from 'fs';
// Niveles personalizados
const customLevels = {
    levels: {
        error: 0,
        warn: 1,
        info: 2,
        http: 3,
        debug: 4,
        business: 5,
        security: 6
    },
    colors: {
        error: 'red',
        warn: 'yellow',
        info: 'green',
        http: 'magenta',
        debug: 'blue',
        business: 'cyan',
        security: 'red bold'
    }
};
// Crear directorio de logs
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}
// Formatos
const fileFormat = winston.format.combine(winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston.format.errors({ stack: true }), winston.format.json());
const consoleFormat = winston.format.combine(winston.format.colorize({ all: true }), winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston.format.printf((info) => `${info.timestamp} [${info.level}]: ${info.message}`));
// Logger Principal
const logger = winston.createLogger({
    levels: customLevels.levels,
    level: process.env.LOG_LEVEL || 'info',
    format: fileFormat,
    transports: [
        new winston.transports.Console({
            format: consoleFormat,
            level: 'debug'
        }),
        new winston.transports.File({ filename: path.join(logsDir, 'error.log'), level: 'error' }),
        new winston.transports.File({ filename: path.join(logsDir, 'combined.log') }),
        new winston.transports.File({ filename: path.join(logsDir, 'business.log'), level: 'business' }),
        new winston.transports.File({ filename: path.join(logsDir, 'security.log'), level: 'security' })
    ]
});
winston.addColors(customLevels.colors);
// --- Funciones Helper ---
export const logError = (message, meta = {}) => {
    logger.error(message, { timestamp: new Date().toISOString(), ...meta });
};
export const logWarn = (message, meta = {}) => {
    logger.warn(message, { timestamp: new Date().toISOString(), ...meta });
};
export const logInfo = (message, meta = {}) => {
    logger.info(message, { timestamp: new Date().toISOString(), ...meta });
};
export const logBusiness = (event, data = {}) => {
    logger.log('business', `📊 Negocio: ${event}`, { event, ...data });
};
export const logSecurity = (event, data = {}) => {
    logger.log('security', `🔐 Seguridad: ${event}`, { event, ...data });
};
// Middleware para Express
export const createLoggingMiddleware = () => {
    return (req, res, next) => {
        const start = Date.now();
        logger.http(`📨 ${req.method} ${req.url}`);
        res.on('finish', () => {
            const duration = Date.now() - start;
            const msg = `📤 ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`;
            if (res.statusCode >= 400) {
                logger.warn(msg);
            }
            else {
                logger.http(msg);
            }
        });
        next();
    };
};
export default logger;
