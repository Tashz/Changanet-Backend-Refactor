/**
 * Controlador de Administración (Migrado a TypeScript)
 */
import { prisma } from '../config/prisma.js';
// @ts-ignore
import { createNotification } from '../services/notificationService.js';
// @ts-ignore
import { releaseFunds } from '../services/paymentService.js';
/**
 * Obtener solicitudes de verificación pendientes
 */
export const getPendingVerifications = async (req, res) => {
    try {
        const pendingRequests = await prisma.verification_requests.findMany({
            where: { estado: 'pendiente' },
            include: {
                usuario: {
                    select: {
                        id: true, nombre: true, email: true, telefono: true, rol: true
                    }
                }
            },
            orderBy: { creado_en: 'asc' }
        });
        res.json({ success: true, data: pendingRequests });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Error interno' });
    }
};
/**
 * Aprobar verificación
 */
export const approveVerification = async (req, res) => {
    const { requestId } = req.params;
    const adminId = req.user?.id;
    try {
        const request = await prisma.verification_requests.findUnique({
            where: { id: requestId },
            include: { usuario: true }
        });
        if (!request)
            return res.status(404).json({ success: false, error: 'No encontrado' });
        if (request.estado !== 'pendiente')
            return res.status(400).json({ success: false, error: 'Ya procesado' });
        await prisma.verification_requests.update({
            where: { id: requestId },
            data: { estado: 'aprobado' } // Agrega revisado_por si tienes el campo
        });
        await prisma.usuarios.update({
            where: { id: request.usuario_id },
            data: { esta_verificado: true }
        });
        try {
            await createNotification(request.usuario_id, 'verificacion_aprobada', '¡Identidad verificada!');
        }
        catch (e) { }
        res.json({ success: true, message: 'Aprobado' });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Error interno' });
    }
};
/**
 * Rechazar verificación
 */
export const rejectVerification = async (req, res) => {
    const { requestId } = req.params;
    const { motivo_rechazo } = req.body;
    try {
        const request = await prisma.verification_requests.findUnique({ where: { id: requestId } });
        if (!request || request.estado !== 'pendiente') {
            return res.status(400).json({ success: false, error: 'Solicitud inválida' });
        }
        await prisma.verification_requests.update({
            where: { id: requestId },
            data: {
                estado: 'rechazado',
                // motivo_rechazo: motivo_rechazo // Descomenta si agregaste este campo al schema
            }
        });
        try {
            await createNotification(request.usuario_id, 'verificacion_rechazada', `Rechazado. Motivo: ${motivo_rechazo || 'Documentación insuficiente'}`);
        }
        catch (e) { }
        res.json({ success: true, message: 'Rechazado' });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Error interno' });
    }
};
/**
 * Estadísticas del Sistema
 */
export const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, verifiedUsers, totalServices, completedServices] = await Promise.all([
            prisma.usuarios.count(),
            prisma.usuarios.count({ where: { esta_verificado: true } }),
            prisma.servicios.count(),
            prisma.servicios.count({ where: { estado: 'COMPLETADO' } })
        ]);
        res.json({
            success: true,
            data: {
                users: { total: totalUsers, verified: verifiedUsers },
                services: { total: totalServices, completed: completedServices }
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: 'Error' });
    }
};
/**
 * Gestión de Usuarios
 */
export const getUsersList = async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const where = {};
        if (search) {
            where.OR = [
                { nombre: { contains: String(search), mode: 'insensitive' } },
                { email: { contains: String(search), mode: 'insensitive' } }
            ];
        }
        const users = await prisma.usuarios.findMany({
            where,
            select: { id: true, nombre: true, email: true, rol: true, esta_verificado: true, bloqueado: true },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit)
        });
        res.json({ success: true, data: users });
    }
    catch (error) {
        res.status(500).json({ error: 'Error' });
    }
};
export const toggleUserBlock = async (req, res) => {
    const { userId } = req.params;
    const { blocked } = req.body;
    if (userId === req.user?.id)
        return res.status(400).json({ error: 'No puedes bloquearte a ti mismo' });
    try {
        await prisma.usuarios.update({
            where: { id: userId },
            data: { bloqueado: Boolean(blocked) }
        });
        res.json({ success: true, message: `Usuario ${blocked ? 'bloqueado' : 'desbloqueado'}` });
    }
    catch (error) {
        res.status(500).json({ error: 'Error' });
    }
};
export const manualReleaseFunds = async (req, res) => {
    try {
        const { paymentId } = req.params;
        await releaseFunds(paymentId); // Usamos el servicio de pagos que ya migramos
        res.json({ success: true, message: 'Fondos liberados' });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
