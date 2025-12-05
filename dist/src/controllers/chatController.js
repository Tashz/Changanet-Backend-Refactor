/**
 * Controlador de Chat Unificado (Migrado a TypeScript)
 * Gestiona conversaciones y mensajes entre usuarios.
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore
import { createNotification } from '../services/notificationService.js';
/**
 * 1. Obtener/Crear Conversación (Inicia chat)
 */
export const openOrCreateConversation = async (req, res) => {
    const currentUserId = req.user?.id;
    const { targetUserId } = req.body; // Unificamos nombre (antes era clientId/professionalId)
    try {
        if (!targetUserId)
            return res.status(400).json({ error: 'Falta targetUserId' });
        // Verificar usuarios
        const [me, target] = await Promise.all([
            prisma.usuarios.findUnique({ where: { id: currentUserId } }),
            prisma.usuarios.findUnique({ where: { id: targetUserId } })
        ]);
        if (!me || !target)
            return res.status(404).json({ error: 'Usuario no encontrado' });
        // Buscar mensajes previos
        const lastMessage = await prisma.mensajes.findFirst({
            where: {
                OR: [
                    { remitente_id: currentUserId, destinatario_id: targetUserId },
                    { remitente_id: targetUserId, destinatario_id: currentUserId }
                ]
            },
            orderBy: { creado_en: 'desc' }
        });
        // Generamos un ID virtual de conversación (siempre ordenado alfabéticamente para ser consistente)
        const participants = [currentUserId, targetUserId].sort();
        const conversationId = `${participants[0]}-${participants[1]}`;
        res.json({
            conversationId,
            participants: { me, target },
            lastMessage,
            isNew: !lastMessage
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al abrir conversación' });
    }
};
/**
 * 2. Listar Conversaciones del Usuario (Bandeja de entrada)
 */
export const getUserConversations = async (req, res) => {
    const userId = req.user?.id;
    try {
        // Agrupar mensajes para encontrar con quién ha hablado
        // Nota: Prisma no tiene "distinct on" nativo fácil para esto en todos los DBs, 
        // así que traemos los últimos mensajes y filtramos en memoria (más seguro para SQLite/Postgres híbrido)
        // Traemos mensajes donde soy remitente o destinatario
        const messages = await prisma.mensajes.findMany({
            where: {
                OR: [{ remitente_id: userId }, { destinatario_id: userId }]
            },
            orderBy: { creado_en: 'desc' },
            // Traemos bastantes para asegurar cubrir conversaciones recientes
            take: 200,
            include: {
                remitente: { select: { id: true, nombre: true, url_foto_perfil: true } },
                destinatario: { select: { id: true, nombre: true, url_foto_perfil: true } }
            }
        });
        // Filtramos para obtener la última interacción por usuario
        const conversationsMap = new Map();
        messages.forEach((msg) => {
            const otherUser = msg.remitente_id === userId ? msg.destinatario : msg.remitente;
            const conversationId = [userId, otherUser.id].sort().join('-'); // ID único
            if (!conversationsMap.has(conversationId)) {
                conversationsMap.set(conversationId, {
                    conversationId,
                    otherUser,
                    lastMessage: {
                        contenido: msg.contenido,
                        createdAt: msg.creado_en,
                        isRead: msg.esta_leido,
                        isMine: msg.remitente_id === userId
                    }
                });
            }
        });
        const conversations = Array.from(conversationsMap.values());
        res.json(conversations);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error obteniendo conversaciones' });
    }
};
/**
 * 3. Obtener Historial de Mensajes (Chat individual)
 */
export const getMessageHistory = async (req, res) => {
    const userId = req.user?.id;
    const { targetUserId } = req.params; // Lo pasamos por URL params, más limpio
    const limit = Number(req.query.limit) || 50;
    try {
        const messages = await prisma.mensajes.findMany({
            where: {
                OR: [
                    { remitente_id: userId, destinatario_id: targetUserId },
                    { remitente_id: targetUserId, destinatario_id: userId }
                ]
            },
            orderBy: { creado_en: 'asc' }, // Historial cronológico
            take: limit
        });
        res.json(messages);
    }
    catch (error) {
        res.status(500).json({ error: 'Error obteniendo historial' });
    }
};
/**
 * 4. Enviar Mensaje (REST API)
 * Nota: El socket.ts también maneja esto, pero tener endpoint REST es útil para fallback.
 */
export const sendMessage = async (req, res) => {
    const senderId = req.user?.id;
    const { recipientId, content, image } = req.body;
    try {
        if (!recipientId || (!content && !image)) {
            return res.status(400).json({ error: 'Datos incompletos' });
        }
        const message = await prisma.mensajes.create({
            data: {
                remitente_id: senderId,
                destinatario_id: recipientId,
                contenido: content || '',
                url_imagen: image || null,
                esta_leido: false
            }
        });
        // Notificaciones (Async)
        try {
            const sender = await prisma.usuarios.findUnique({ where: { id: senderId } });
            await createNotification(recipientId, 'nuevo_mensaje', `Mensaje de ${sender?.nombre}`);
        }
        catch (e) {
            console.warn('Error notif:', e);
        }
        res.status(201).json(message);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error enviando mensaje' });
    }
};
/**
 * 5. Marcar como leído
 */
export const markAsRead = async (req, res) => {
    const userId = req.user?.id;
    const { senderId } = req.body; // ID de quien me envió los mensajes
    try {
        await prisma.mensajes.updateMany({
            where: {
                remitente_id: senderId,
                destinatario_id: userId,
                esta_leido: false
            },
            data: { esta_leido: true }
        });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Error al marcar leídos' });
    }
};
