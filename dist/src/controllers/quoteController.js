/**
 * Controlador de Cotizaciones (Solicitud de Presupuestos)
 * Implementa REQ-31 a REQ-35: Flujo de solicitud y respuesta de presupuestos.
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore
import { createNotification } from '../services/notificationService.js';
/**
 * Crear una solicitud de presupuesto (Cliente)
 */
export const createQuote = async (req, res) => {
    const userId = req.user?.id;
    const { descripcion, zona_cobertura, profesionales_ids } = req.body;
    try {
        if (!descripcion) {
            return res.status(400).json({ error: 'La descripción es obligatoria' });
        }
        // Creamos la cotización
        const quote = await prisma.cotizaciones.create({
            data: {
                cliente_id: userId,
                descripcion,
                zona_cobertura
                // Nota: profesionales_solicitados no existe en el schema actual
                // Si necesitas esta funcionalidad, agrégala al schema primero
            }
        });
        // Notificar si hubo profesionales seleccionados específicamente
        if (profesionales_ids && Array.isArray(profesionales_ids)) {
            profesionales_ids.forEach(async (proId) => {
                try {
                    await createNotification(proId, 'nueva_cotizacion', `Te han invitado a cotizar un trabajo: "${descripcion.substring(0, 30)}..."`);
                }
                catch (e) { }
            });
        }
        res.status(201).json(quote);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creando cotización' });
    }
};
/**
 * Obtener cotizaciones del Cliente (Mis Solicitudes)
 */
export const getClientQuotes = async (req, res) => {
    const userId = req.user?.id;
    try {
        const quotes = await prisma.cotizaciones.findMany({
            where: { cliente_id: userId },
            include: {
                respuestas: {
                    include: {
                        profesional: { select: { id: true, nombre: true, url_foto_perfil: true, perfil_profesional: true } }
                    }
                }
            },
            orderBy: { creado_en: 'desc' }
        });
        res.json(quotes);
    }
    catch (error) {
        res.status(500).json({ error: 'Error obteniendo cotizaciones' });
    }
};
/**
 * Responder a una cotización (Profesional)
 */
export const replyToQuote = async (req, res) => {
    const professionalId = req.user?.id;
    const { quoteId } = req.params;
    const { precio, comentario } = req.body;
    try {
        // Verificar que no haya respondido ya - buscamos manualmente
        const existing = await prisma.cotizacion_respuestas.findUnique({
            where: {
                cotizacion_id_profesional_id: {
                    cotizacion_id: quoteId,
                    profesional_id: professionalId
                }
            }
        });
        if (existing)
            return res.status(400).json({ error: 'Ya respondiste a esta cotización' });
        const reply = await prisma.cotizacion_respuestas.create({
            data: {
                cotizacion_id: quoteId,
                profesional_id: professionalId,
                precio: parseFloat(precio),
                comentario,
                estado: 'PENDIENTE'
            }
        });
        // Notificar al cliente
        const originalQuote = await prisma.cotizaciones.findUnique({ where: { id: quoteId } });
        if (originalQuote) {
            await createNotification(originalQuote.cliente_id, 'presupuesto_recibido', `Has recibido una oferta de $${precio} para tu solicitud.`);
        }
        res.status(201).json(reply);
    }
    catch (error) {
        res.status(500).json({ error: 'Error enviando presupuesto' });
    }
};
/**
 * Aceptar un presupuesto (Cliente) -> Esto crea el Servicio automáticamente
 */
export const acceptQuote = async (req, res) => {
    const userId = req.user?.id;
    const { responseId } = req.params;
    try {
        // Buscar la respuesta y la cotización original
        const reply = await prisma.cotizacion_respuestas.findUnique({
            where: { id: responseId },
            include: { cotizacion: true }
        });
        if (!reply)
            return res.status(404).json({ error: 'Presupuesto no encontrado' });
        if (reply.cotizacion.cliente_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        // 1. Marcar respuesta como ACEPTADA
        await prisma.cotizacion_respuestas.update({
            where: { id: responseId },
            data: { estado: 'ACEPTADO' }
        });
        // 2. Crear el Servicio automáticamente (Estado: PENDIENTE de pago/agenda)
        const newService = await prisma.servicios.create({
            data: {
                cliente_id: userId,
                profesional_id: reply.profesional_id,
                descripcion: reply.cotizacion.descripcion + ` (Presupuesto aceptado: $${reply.precio})`,
                estado: 'AGENDADO',
                es_urgente: false
            }
        });
        res.json({ success: true, serviceId: newService.id, message: 'Presupuesto aceptado y servicio creado' });
    }
    catch (error) {
        res.status(500).json({ error: 'Error aceptando presupuesto' });
    }
};
