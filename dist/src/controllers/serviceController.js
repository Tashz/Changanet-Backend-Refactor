/**
 * Controlador de Servicios (Migrado a TypeScript)
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore - Servicios pendientes de migración
import { sendNotification, createNotification } from '../services/notificationService.js';
/**
 * Agendar nuevo servicio
 */
export const scheduleService = async (req, res) => {
    const clientId = req.user?.id;
    const { profesional_id, descripcion, fecha_agendada, es_urgente } = req.body;
    try {
        if (!profesional_id || !descripcion || !fecha_agendada) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        const scheduledDate = new Date(fecha_agendada);
        if (scheduledDate <= new Date()) {
            return res.status(400).json({ error: 'La fecha debe ser futura' });
        }
        // Verificar disponibilidad (Opcional: Si no hay disponibilidad, se puede crear igual como "solicitud")
        // Por simplicidad en MVP, asumimos que siempre se puede agendar o verificamos si existe slot
        /*
        const availability = await prisma.disponibilidad.findFirst({
           where: { ... }
        });
        if (!availability) return res.status(400).json({ error: 'Horario no disponible' });
        */
        const service = await prisma.servicios.create({
            data: {
                cliente_id: clientId,
                profesional_id: String(profesional_id), // Aseguramos string (UUID)
                descripcion,
                estado: 'PENDIENTE', // Usamos el Enum de Prisma (Mayúsculas)
                fecha_agendada: scheduledDate,
                es_urgente: Boolean(es_urgente) || false
            }
        });
        // Notificaciones (No bloqueantes)
        try {
            const urgentMsg = es_urgente ? ' 🔥 URGENTE' : '';
            await createNotification(clientId, 'servicio_agendado', `Servicio creado para el ${scheduledDate.toLocaleDateString()}`);
            // Notificar al profesional (Si tuvieramos su ID real)
            // await createNotification(profesional_id...);
        }
        catch (e) {
            console.warn("Error enviando notificación:", e);
        }
        res.status(201).json(service);
    }
    catch (error) {
        console.error('Error scheduling service:', error);
        res.status(500).json({ error: 'Error al agendar servicio' });
    }
};
/**
 * Obtener servicios del cliente
 */
export const getClientServices = async (req, res) => {
    const clientId = req.user?.id;
    try {
        const services = await prisma.servicios.findMany({
            where: { cliente_id: clientId },
            include: {
                profesional: { select: { nombre: true, email: true } }
            },
            orderBy: { creado_en: 'desc' }
        });
        res.status(200).json(services);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error obteniendo servicios' });
    }
};
/**
 * Obtener servicios del profesional
 */
export const getProfessionalServices = async (req, res) => {
    const professionalId = req.user?.id;
    try {
        const services = await prisma.servicios.findMany({
            where: { profesional_id: professionalId },
            include: {
                cliente: { select: { nombre: true, email: true } }
            },
            orderBy: [
                { es_urgente: 'desc' },
                { creado_en: 'desc' }
            ]
        });
        res.status(200).json(services);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error obteniendo servicios' });
    }
};
/**
 * Actualizar estado del servicio
 */
export const updateServiceStatus = async (req, res) => {
    const userId = req.user?.id;
    const { serviceId } = req.params;
    const { estado } = req.body; // 'AGENDADO', 'COMPLETADO', etc.
    try {
        // Validar estado (Usando strings compatibles con el Enum)
        const validStatuses = ['PENDIENTE', 'AGENDADO', 'COMPLETADO', 'CANCELADO'];
        const estadoUpper = String(estado).toUpperCase();
        if (!validStatuses.includes(estadoUpper)) {
            return res.status(400).json({ error: 'Estado inválido' });
        }
        const service = await prisma.servicios.findUnique({
            where: { id: serviceId }
        });
        if (!service)
            return res.status(404).json({ error: 'Servicio no encontrado' });
        if (service.profesional_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        const updated = await prisma.servicios.update({
            where: { id: serviceId },
            data: {
                estado: estadoUpper, // Casting a any para evitar conflicto de Enum estricto
                completado_en: estadoUpper === 'COMPLETADO' ? new Date() : null
            }
        });
        // Notificaciones y Métricas (Ignoramos errores aquí)
        try {
            if (estadoUpper === 'COMPLETADO') {
                // captureMessage(...);
                // incrementServiceCompleted(...);
            }
            await sendNotification(service.cliente_id, 'servicio_actualizado', `Estado: ${estadoUpper}`);
        }
        catch (e) {
            console.warn("Error en notificaciones post-update");
        }
        res.json(updated);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error actualizando servicio' });
    }
};
/**
 * Marcar como urgente (Solo cliente)
 */
export const toggleUrgentService = async (req, res) => {
    const userId = req.user?.id;
    const { serviceId } = req.params;
    const { es_urgente } = req.body;
    try {
        const service = await prisma.servicios.findUnique({ where: { id: serviceId } });
        if (!service)
            return res.status(404).json({ error: 'No encontrado' });
        if (service.cliente_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        const updated = await prisma.servicios.update({
            where: { id: serviceId },
            data: { es_urgente: Boolean(es_urgente) }
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Error interno' });
    }
};
