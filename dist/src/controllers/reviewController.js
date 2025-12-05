/**
 * Controlador de Reseñas (Corregido Definitivo)
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore
import { uploadImage } from '../services/storageService.js';
// @ts-ignore
import { createNotification } from '../services/notificationService.js';
/**
 * Crear reseña
 */
export const createReview = async (req, res) => {
    const userId = req.user?.id;
    const { servicio_id, calificacion, comentario } = req.body;
    const rating = parseInt(calificacion);
    if (isNaN(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Calificación inválida (1-5)' });
    }
    try {
        const service = await prisma.servicios.findUnique({
            where: { id: servicio_id },
            include: { cliente: true, profesional: true }
        });
        // 👇 SOLUCIÓN DEFINTIVA: Casteamos a 'any' para forzar la aceptación de 'PAGADO'
        const estadoActual = service?.estado;
        if (!service || (estadoActual !== 'COMPLETADO' && estadoActual !== 'PAGADO')) {
            return res.status(403).json({ error: 'Solo servicios completados o pagados pueden reseñarse' });
        }
        if (service.cliente_id !== userId)
            return res.status(403).json({ error: 'No autorizado' });
        const existing = await prisma.resenas.findUnique({ where: { servicio_id } });
        if (existing)
            return res.status(400).json({ error: 'Ya existe una reseña para este servicio' });
        let url_foto = null;
        if (req.file) {
            try {
                const result = await uploadImage(req.file.buffer, { folder: 'changanet/reviews' });
                url_foto = result.secure_url;
            }
            catch (e) {
                return res.status(500).json({ error: 'Error subiendo imagen' });
            }
        }
        const review = await prisma.resenas.create({
            data: {
                servicio_id,
                cliente_id: userId,
                calificacion: rating,
                comentario,
                url_foto
            }
        });
        // Actualizar promedio del profesional
        const allReviews = await prisma.resenas.findMany({
            where: { servicio: { profesional_id: service.profesional_id } }
        });
        const avg = allReviews.reduce((acc, r) => acc + r.calificacion, 0) / allReviews.length;
        await prisma.perfiles_profesionales.update({
            where: { usuario_id: service.profesional_id },
            data: { calificacion_promedio: avg }
        });
        // Notificar
        try {
            await createNotification(service.profesional_id, 'resena_recibida', `Nueva reseña de ${service.cliente.nombre}: ${rating} estrellas`);
        }
        catch (e) { }
        res.status(201).json(review);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creando reseña' });
    }
};
/**
 * Obtener reseñas de un profesional
 */
export const getReviewsByProfessional = async (req, res) => {
    const { professionalId } = req.params;
    try {
        const reviews = await prisma.resenas.findMany({
            where: { servicio: { profesional_id: professionalId } },
            include: {
                servicio: true,
                cliente: { select: { nombre: true, url_foto_perfil: true } }
            },
            orderBy: { creado_en: 'desc' }
        });
        res.json(reviews);
    }
    catch (error) {
        res.status(500).json({ error: 'Error obteniendo reseñas' });
    }
};
/**
 * Estadísticas de reseñas
 */
export const getReviewStats = async (req, res) => {
    const { professionalId } = req.params;
    try {
        const reviews = await prisma.resenas.findMany({
            where: { servicio: { profesional_id: professionalId } },
            select: { calificacion: true, creado_en: true }
        });
        const total = reviews.length;
        const avg = total > 0 ? reviews.reduce((a, b) => a + b.calificacion, 0) / total : 0;
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviews.forEach((r) => {
            const score = r.calificacion;
            if (distribution[score] !== undefined)
                distribution[score]++;
        });
        res.json({
            total,
            average: parseFloat(avg.toFixed(1)),
            distribution
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Error en stats' });
    }
};
/**
 * Verificar elegibilidad
 */
export const checkReviewEligibility = async (req, res) => {
    const userId = req.user?.id;
    const { servicioId } = req.params;
    try {
        const service = await prisma.servicios.findUnique({ where: { id: servicioId } });
        if (!service)
            return res.status(404).json({ error: 'No encontrado' });
        if (service.cliente_id !== userId)
            return res.json({ canReview: false, reason: 'No eres el cliente' });
        // 👇 SOLUCIÓN DEFINTIVA: Casteamos a 'any' aquí también
        const estadoActual = service.estado;
        if (estadoActual !== 'COMPLETADO' && estadoActual !== 'PAGADO') {
            return res.json({ canReview: false, reason: 'Servicio no finalizado' });
        }
        const existing = await prisma.resenas.findUnique({ where: { servicio_id: servicioId } });
        if (existing)
            return res.json({ canReview: false, reason: 'Ya reseñado' });
        res.json({ canReview: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Error interno' });
    }
};
