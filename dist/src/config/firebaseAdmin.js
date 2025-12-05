/**
 * Configuración de Firebase Admin SDK (Migrado a TypeScript)
 */
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
let messaging = null;
let auth = null;
let storage = null;
/**
 * Inicialización condicional
 */
try {
    // Buscamos el archivo de credenciales de forma segura
    // Nota: Usamos process.cwd() para buscar desde la raíz del proyecto
    const serviceAccountPath = path.join(process.cwd(), 'src', 'config', 'serviceAccountKey.json');
    if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        if (admin.apps.length === 0) {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: process.env.FIREBASE_PROJECT_ID || 'changanet-notifications',
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'changanet-notifications.firebasestorage.app'
            });
            console.log('✅ Firebase Admin inicializado correctamente');
            messaging = admin.messaging();
            auth = admin.auth();
            storage = admin.storage();
        }
        else {
            // Si ya estaba inicializado (raro en este setup, pero por si acaso)
            messaging = admin.messaging();
            auth = admin.auth();
            storage = admin.storage();
        }
    }
    else {
        console.warn('⚠️ No se encontró "src/config/serviceAccountKey.json". Firebase deshabilitado.');
    }
}
catch (error) {
    console.warn('⚠️ Error inicializando Firebase Admin (funcionalidades deshabilitadas).');
}
// Exportamos las instancias para que otros servicios las usen
export { auth, storage, messaging };
/**
 * Envía una notificación push a un dispositivo
 */
export const sendPushNotification = async (token, title, body, data = {}) => {
    if (!messaging) {
        console.warn('Firebase Messaging no disponible - Push omitido');
        return null;
    }
    if (!token)
        return null;
    try {
        const message = {
            token,
            notification: { title, body },
            data: {
                timestamp: new Date().toISOString(),
                ...data // data debe ser string key-value, asegúrate de no mandar objetos anidados complejos
            }
        };
        const response = await messaging.send(message);
        console.log('📱 Notificación push enviada:', response);
        return response;
    }
    catch (error) {
        console.error('Error al enviar notificación push:', error);
        throw error;
    }
};
/**
 * Envío masivo (Multicast)
 */
export const sendMulticastPushNotification = async (tokens, title, body, data = {}) => {
    if (!messaging) {
        console.warn('Firebase Messaging no disponible - Multicast omitido');
        return null;
    }
    if (!tokens || tokens.length === 0)
        return null;
    try {
        const message = {
            tokens,
            notification: { title, body },
            data: {
                timestamp: new Date().toISOString(),
                ...data
            }
        };
        const response = await messaging.sendEachForMulticast(message);
        console.log(`📱 Multicast enviado. Éxitos: ${response.successCount}, Fallos: ${response.failureCount}`);
        return response;
    }
    catch (error) {
        console.error('Error al enviar multicast:', error);
        throw error;
    }
};
