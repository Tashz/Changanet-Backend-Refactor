/**
 * Configuración de Socket.IO (Definitiva)
 * Maneja eventos en tiempo real: Chat, Estado "Escribiendo", etc.
 */
import jwt from "jsonwebtoken";
import { prisma } from "./config/prisma.js";
// @ts-ignore
import { createNotification } from "./services/notificationService.js";
export const initializeSocketIO = (io) => {
    // Middleware de Autenticación
    io.use(async (socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            if (process.env.NODE_ENV === 'development') {
                console.warn("⚠️ Dev Mode: Socket sin token permitido (Usuario Test)");
                socket.isDevMode = true;
                // Usuario mock para pruebas locales sin login
                socket.user = { id: 'test-user-id', nombre: 'Test User', rol: 'cliente' };
                return next();
            }
            return next(new Error("Authentication required"));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await prisma.usuarios.findUnique({
                where: { id: decoded.userId || decoded.id },
                select: { id: true, nombre: true, rol: true }
            });
            if (!user)
                return next(new Error("User not found"));
            socket.user = user;
            next();
        }
        catch (err) {
            next(new Error("Invalid Token"));
        }
    });
    // Eventos de Conexión
    io.on("connection", (socket) => {
        console.log(`🔌 Usuario conectado: ${socket.id} (${socket.user?.nombre})`);
        // Unir al usuario a su sala personal (para recibir notificaciones privadas)
        if (socket.user?.id) {
            socket.join(socket.user.id);
            console.log(`👤 Unido a sala personal: ${socket.user.id}`);
        }
        /**
         * Evento: Enviar Mensaje
         */
        socket.on("sendMessage", async (data) => {
            const { recipientId, content, image } = data;
            const senderId = socket.user?.id;
            if (!recipientId || (!content && !image))
                return;
            try {
                // 1. Guardar en DB
                const message = await prisma.mensajes.create({
                    data: {
                        remitente_id: senderId,
                        destinatario_id: recipientId,
                        contenido: content || '',
                        url_imagen: image || null,
                        esta_leido: false
                    },
                    include: {
                        remitente: { select: { id: true, nombre: true, url_foto_perfil: true } }
                    }
                });
                // 2. Emitir al destinatario (Tiempo Real)
                io.to(recipientId).emit("receiveMessage", message);
                // 3. Confirmar al remitente (para que sepa que llegó al servidor)
                socket.emit("messageSent", message);
                // 4. Enviar Notificación Push (Usando el servicio migrado)
                // Solo si el usuario NO está conectado al socket en ese momento (opcional)
                try {
                    await createNotification(recipientId, 'nuevo_mensaje', `Nuevo mensaje de ${socket.user.nombre}`, { messageId: message.id });
                }
                catch (e) {
                    console.warn("Error notif push socket:", e);
                }
            }
            catch (error) {
                console.error("Error socket sendMessage:", error);
                socket.emit("error", { message: "Error enviando mensaje" });
            }
        });
        /**
         * Evento: Escribiendo...
         */
        socket.on("typing", (data) => {
            const { recipientId, isTyping } = data;
            io.to(recipientId).emit("userTyping", {
                userId: socket.user?.id,
                isTyping
            });
        });
        /**
         * Evento: Marcar como leído
         */
        socket.on("markRead", async (data) => {
            const { senderId } = data;
            const myId = socket.user?.id;
            try {
                await prisma.mensajes.updateMany({
                    where: { remitente_id: senderId, destinatario_id: myId, esta_leido: false },
                    data: { esta_leido: true }
                });
                // Avisar al otro que ya lo leí
                io.to(senderId).emit("messagesRead", { by: myId });
            }
            catch (e) {
                console.error(e);
            }
        });
        socket.on("disconnect", () => {
            console.log("Usuario desconectado:", socket.id);
        });
    });
};
