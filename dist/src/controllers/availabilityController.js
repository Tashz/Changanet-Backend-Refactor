/**
 * Controlador de Disponibilidad (Migrado a TypeScript)
 * Gestiona horarios, reservas y agenda.
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore
import { createNotification } from '../services/notificationService.js';
/**
 * Crear horario disponible (Solo Profesional)
 */
export const createAvailability = async (req, res) => {
    const userId = req.user?.id;
    const { fecha, hora_inicio, hora_fin, esta_disponible } = req.body;
    try {
        const user = await prisma.usuarios.findUnique({ where: { id: userId } });
        if (user?.rol !== 'profesional') {
            return res.status(403).json({ error: 'Solo profesionales' });
        }
        const start = new Date(hora_inicio);
        const end = new Date(hora_fin);
        // Validar solapamiento
        const existingSlots = await prisma.disponibilidad.findMany({
            where: {
                profesional_id: userId,
                fecha: new Date(fecha),
                OR: [
                    {
                        AND: [
                            { hora_inicio: { lte: start } },
                            { hora_fin: { gt: start } }
                        ]
                    },
                    {
                        AND: [
                            { hora_inicio: { lt: end } },
                            { hora_fin: { gte: end } }
                        ]
                    }
                ]
            }
        });
        if (existingSlots.length > 0) {
            return res.status(400).json({ error: 'Horario superpuesto' });
        }
        const availability = await prisma.disponibilidad.create({
            data: {
                profesional_id: userId,
                fecha: new Date(fecha),
                hora_inicio: start,
                hora_fin: end,
                esta_disponible: esta_disponible !== undefined ? Boolean(esta_disponible) : true
            }
        });
        res.status(201).json(availability);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creando disponibilidad' });
    }
};
/**
 * Ver disponibilidad (Cliente/Publico)
 */
export const getAvailability = async (req, res) => {
    const { professionalId } = req.params;
    const { date } = req.query;
    try {
        let startDate = new Date();
        let endDate = new Date();
        if (date) {
            startDate = new Date(String(date));
            endDate = new Date(String(date));
            endDate.setDate(endDate.getDate() + 1);
        }
        else {
            endDate.setDate(endDate.getDate() + 7); // Próximos 7 días
        }
        const availabilities = await prisma.disponibilidad.findMany({
            where: {
                profesional_id: professionalId,
                fecha: {
                    gte: startDate,
                    lt: endDate
                },
                esta_disponible: true,
                reservado_por: null // Solo mostrar libres
            },
            orderBy: { hora_inicio: 'asc' }
        });
        res.json(availabilities);
    }
    catch (error) {
        res.status(500).json({ error: 'Error obteniendo disponibilidad' });
    }
};
/**
 * Actualizar estado (Profesional)
 */
export const updateAvailability = async (req, res) => {
    const userId = req.user?.id;
    const { slotId } = req.params;
    const { esta_disponible } = req.body;
    try {
        const slot = await prisma.disponibilidad.findUnique({ where: { id: slotId } });
        if (!slot || slot.profesional_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        const updated = await prisma.disponibilidad.update({
            where: { id: slotId },
            data: { esta_disponible: Boolean(esta_disponible) }
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Error actualizando' });
    }
};
/**
 * Reservar Slot (Cliente) -> Crea Servicio
 */
export const bookAvailability = async (req, res) => {
    const userId = req.user?.id;
    const { slotId } = req.params;
    const { descripcion } = req.body;
    try {
        const user = await prisma.usuarios.findUnique({ where: { id: userId } });
        if (user?.rol !== 'cliente')
            return res.status(403).json({ error: 'Solo clientes pueden reservar' });
        const slot = await prisma.disponibilidad.findUnique({
            where: { id: slotId },
            include: { profesional: true }
        });
        if (!slot)
            return res.status(404).json({ error: 'Slot no encontrado' });
        if (!slot.esta_disponible || slot.reservado_por)
            return res.status(400).json({ error: 'Ya reservado o no disponible' });
        // Crear Servicio
        const service = await prisma.servicios.create({
            data: {
                cliente_id: userId,
                profesional_id: slot.profesional_id,
                descripcion: descripcion || `Reserva: ${slot.fecha.toISOString().split('T')[0]}`,
                estado: 'AGENDADO',
                fecha_agendada: slot.hora_inicio // Usamos hora inicio como referencia
            }
        });
        // Actualizar Slot
        const updatedSlot = await prisma.disponibilidad.update({
            where: { id: slotId },
            data: {
                reservado_por: userId,
                reservado_en: new Date(),
                servicio_id: service.id,
                esta_disponible: false
            }
        });
        // Notificaciones
        try {
            await createNotification(userId, 'servicio_agendado', `Turno confirmado con ${slot.profesional.nombre}`);
            await createNotification(slot.profesional_id, 'nueva_reserva', `Nuevo turno agendado por ${user.nombre}`);
        }
        catch (e) { }
        res.status(201).json({ message: 'Reserva exitosa', service, slot: updatedSlot });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al reservar' });
    }
};
/**
 * Cancelar Reserva
 */
export const cancelBooking = async (req, res) => {
    const userId = req.user?.id;
    const { slotId } = req.params;
    try {
        const slot = await prisma.disponibilidad.findUnique({
            where: { id: slotId },
            include: { servicio: true }
        });
        if (!slot)
            return res.status(404).json({ error: 'No encontrado' });
        if (slot.reservado_por !== userId && slot.profesional_id !== userId) {
            return res.status(403).json({ error: 'No autorizado' });
        }
        if (slot.servicio) {
            await prisma.servicios.update({
                where: { id: slot.servicio.id },
                data: { estado: 'CANCELADO' }
            });
        }
        await prisma.disponibilidad.update({
            where: { id: slotId },
            data: {
                reservado_por: null,
                reservado_en: null,
                servicio_id: null,
                esta_disponible: true // Liberamos el horario
            }
        });
        res.json({ message: 'Reserva cancelada' });
    }
    catch (error) {
        res.status(500).json({ error: 'Error cancelando' });
    }
};
/**
 * Eliminar Slot (Profesional)
 */
export const deleteAvailability = async (req, res) => {
    const userId = req.user?.id;
    const { slotId } = req.params;
    try {
        const slot = await prisma.disponibilidad.findUnique({ where: { id: slotId } });
        if (!slot || slot.profesional_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        if (slot.reservado_por)
            return res.status(400).json({ error: 'Tiene reserva activa' });
        await prisma.disponibilidad.delete({ where: { id: slotId } });
        res.json({ message: 'Horario eliminado' });
    }
    catch (error) {
        res.status(500).json({ error: 'Error eliminando' });
    }
};
