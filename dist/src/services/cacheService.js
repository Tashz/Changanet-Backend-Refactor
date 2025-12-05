/**
 * Servicio de caché Redis (Migrado a TypeScript)
 */
import { createClient } from 'redis';
// Variable global para almacenar instancia del cliente Redis
let redisClient = null;
/**
 * Inicializa la conexión a Redis
 */
export const initializeRedis = async () => {
    try {
        // Verificar si Redis está configurado
        if (!process.env.REDIS_HOST && !process.env.REDIS_PORT) {
            console.log('ℹ️ Redis no configurado, funcionando sin caché');
            redisClient = null;
            return;
        }
        // Crear cliente Redis
        redisClient = createClient({
            url: `redis://${process.env.REDIS_PASSWORD ? `:${process.env.REDIS_PASSWORD}@` : ''}${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
            socket: {
                connectTimeout: 5000,
                reconnectStrategy: (retries) => {
                    if (retries > 3) {
                        console.warn('Redis max attempts reached, skipping cache');
                        return new Error('Redis max retries reached');
                    }
                    return Math.min(retries * 100, 3000);
                }
            }
        });
        redisClient.on('error', (err) => {
            console.warn('Redis Client Error (continuando sin caché):', err.message);
            // No anulamos redisClient aquí para permitir reconexiones automáticas,
            // pero las funciones get/set deben manejar fallos.
        });
        redisClient.on('connect', () => {
            console.log('✅ Conectado a Redis');
        });
        redisClient.on('ready', () => {
            console.log('✅ Redis listo para usar');
        });
        await redisClient.connect();
    }
    catch (error) {
        console.warn('Redis no disponible, funcionando sin caché:', error.message);
        redisClient = null;
    }
};
/**
 * Obtiene un valor del caché
 */
export const get = async (key) => {
    if (!redisClient || !redisClient.isOpen)
        return null;
    try {
        return await redisClient.get(key);
    }
    catch (error) {
        console.warn('Error obteniendo de caché:', error.message);
        return null;
    }
};
/**
 * Almacena un valor en el caché
 */
export const set = async (key, value, ttlSeconds = 300) => {
    if (!redisClient || !redisClient.isOpen)
        return;
    try {
        await redisClient.setEx(key, ttlSeconds, value);
    }
    catch (error) {
        console.warn('Error almacenando en caché:', error.message);
    }
};
/**
 * Elimina una clave
 */
export const del = async (key) => {
    if (!redisClient || !redisClient.isOpen)
        return;
    try {
        await redisClient.del(key);
    }
    catch (error) {
        console.warn('Error eliminando del caché:', error.message);
    }
};
// --- Funciones de Negocio ---
export const cacheProfessionalSearch = async (filters, results) => {
    const cacheKey = `search:professionals:${JSON.stringify(filters)}`;
    await set(cacheKey, JSON.stringify(results), 600);
};
export const getCachedProfessionalSearch = async (filters) => {
    const cacheKey = `search:professionals:${JSON.stringify(filters)}`;
    const cached = await get(cacheKey);
    if (cached) {
        try {
            return JSON.parse(cached);
        }
        catch (error) {
            console.warn('Error parseando caché de búsqueda:', error.message);
            return null;
        }
    }
    return null;
};
export const cacheProfessionalProfile = async (professionalId, profile) => {
    const cacheKey = `profile:professional:${professionalId}`;
    await set(cacheKey, JSON.stringify(profile), 1800);
};
export const getCachedProfessionalProfile = async (professionalId) => {
    const cacheKey = `profile:professional:${professionalId}`;
    const cached = await get(cacheKey);
    if (cached) {
        try {
            return JSON.parse(cached);
        }
        catch (error) {
            console.warn('Error parseando caché de perfil:', error.message);
            return null;
        }
    }
    return null;
};
export const invalidateProfessionalProfile = async (professionalId) => {
    const cacheKey = `profile:professional:${professionalId}`;
    await del(cacheKey);
};
export const cacheProfessionalRankings = async (rankings) => {
    const cacheKey = 'rankings:professionals';
    await set(cacheKey, JSON.stringify(rankings), 3600);
};
export const getCachedProfessionalRankings = async () => {
    const cacheKey = 'rankings:professionals';
    const cached = await get(cacheKey);
    if (cached) {
        try {
            return JSON.parse(cached);
        }
        catch (error) {
            console.warn('Error parseando caché de rankings:', error.message);
            return null;
        }
    }
    return null;
};
export const invalidateSearchCache = async () => {
    if (!redisClient || !redisClient.isOpen)
        return;
    try {
        const keys = await redisClient.keys('search:*');
        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    }
    catch (error) {
        console.warn('Error invalidando caché de búsquedas:', error.message);
    }
};
export const invalidateRankingsCache = async () => {
    await del('rankings:professionals');
};
export const getCacheStats = async () => {
    if (!redisClient || !redisClient.isOpen) {
        return { redis: false, message: 'Redis no disponible' };
    }
    try {
        const info = await redisClient.info();
        const keys = await redisClient.dbSize();
        // Parseo simple del info string
        const infoObj = {};
        info.split('\n').forEach(line => {
            const parts = line.split(':');
            if (parts.length > 1)
                infoObj[parts[0]] = parts[1].trim();
        });
        return {
            redis: true,
            totalKeys: keys,
            info: infoObj
        };
    }
    catch (error) {
        return { redis: false, error: error.message };
    }
};
export const close = async () => {
    if (redisClient) {
        await redisClient.quit();
        redisClient = null;
    }
};
