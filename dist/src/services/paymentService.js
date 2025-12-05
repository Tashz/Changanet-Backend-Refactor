/**
 * Servicio de Pagos (Definitivo - Postgres Ready)
 */
import { prisma } from '../config/prisma.js';
import * as mpService from './mercadoPagoService.js';
// @ts-ignore
import { createNotification } from './notificationService.js';
export const createPayment = async (userId, serviceId, amount) => {
    const service = await prisma.servicios.findUnique({
        where: { id: serviceId },
        include: { cliente: true, profesional: true }
    });
    if (!service)
        throw new Error("Servicio no encontrado");
    if (service.cliente_id !== userId)
        throw new Error("No autorizado");
    const payment = await prisma.pagos.create({
        data: {
            servicio_id: serviceId,
            cliente_id: userId,
            profesional_id: service.profesional_id,
            monto_total: amount,
            comision_plataforma: 0,
            monto_profesional: amount,
            estado: 'pendiente',
            metodo_pago: 'mercadopago'
        }
    });
    const preferenceData = {
        items: [{
                id: serviceId,
                title: `Servicio: ${service.descripcion}`,
                quantity: 1,
                unit_price: amount,
                currency_id: 'ARS'
            }],
        back_urls: {
            success: `${process.env.FRONTEND_URL}/payment/success`,
            failure: `${process.env.FRONTEND_URL}/payment/failure`,
            pending: `${process.env.FRONTEND_URL}/payment/pending`
        },
        external_reference: payment.id,
        notification_url: `${process.env.BACKEND_URL}/api/payments/webhook`
    };
    const mpResult = await mpService.createPreference(preferenceData);
    // ✅ CORRECCIÓN: Guardamos el ID de preferencia (Ahora la DB lo soporta)
    if (mpResult.id) {
        await prisma.pagos.update({
            where: { id: payment.id },
            data: { mercado_pago_preference_id: mpResult.id }
        });
    }
    return { ...mpResult, paymentId: payment.id };
};
export const releaseFunds = async (paymentId) => {
    const payment = await prisma.pagos.findUnique({ where: { id: paymentId } });
    if (!payment)
        throw new Error("Pago no encontrado");
    if (payment.estado === 'liberado')
        return payment;
    const commissionRate = 0.10;
    const commission = payment.monto_total * commissionRate;
    const finalAmount = payment.monto_total - commission;
    const updated = await prisma.pagos.update({
        where: { id: paymentId },
        data: {
            estado: 'liberado',
            comision_plataforma: commission,
            monto_profesional: finalAmount,
            fecha_liberacion: new Date()
        }
    });
    try {
        await createNotification(payment.profesional_id, 'pago_liberado', `Se liberaron $${finalAmount} por tu servicio.`);
    }
    catch (e) { }
    return updated;
};
export const handleWebhook = async (id, topic) => {
    if (topic === 'payment') {
        const info = await mpService.getPaymentInfo(id);
        const data = info;
        if (data.status === 'approved') {
            const paymentId = data.external_reference;
            if (paymentId) {
                await prisma.pagos.update({
                    where: { id: paymentId },
                    data: {
                        estado: 'aprobado',
                        mercado_pago_id: id,
                        fecha_pago: new Date()
                    }
                });
            }
        }
    }
};
/**
 * Liberación Automática de Fondos (Cron Job)
 * Busca servicios completados hace >24hs y libera el dinero.
 */
export const autoReleaseFunds = async () => {
    console.log('💰 Cron: Iniciando liberación automática de fondos...');
    // 1. Definir el límite de tiempo (24 horas atrás)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    try {
        // 2. Buscar pagos que cumplan las condiciones
        // - El servicio está COMPLETADO
        // - Se completó hace más de 24hs
        // - El pago está "aprobado" (retenido) pero NO "liberado"
        const paymentsToRelease = await prisma.pagos.findMany({
            where: {
                estado: 'aprobado', // Solo procesar los que están retenidos
                servicio: {
                    estado: 'COMPLETADO',
                    completado_en: {
                        lt: twentyFourHoursAgo // "Less Than" (Menor que) hace 24hs
                    }
                }
            },
            include: { servicio: true }
        });
        console.log(`💰 Cron: Se encontraron ${paymentsToRelease.length} pagos para liberar.`);
        let processedCount = 0;
        // 3. Procesar cada pago
        for (const payment of paymentsToRelease) {
            try {
                // Lógica de Comisión (Misma que en releaseFunds manual)
                const commissionRate = 0.10; // 10%
                const commission = payment.monto_total * commissionRate;
                const professionalAmount = payment.monto_total - commission;
                // Actualizar Pago
                await prisma.pagos.update({
                    where: { id: payment.id },
                    data: {
                        estado: 'liberado',
                        comision_plataforma: commission,
                        monto_profesional: professionalAmount,
                        fecha_liberacion: new Date()
                    }
                });
                // Actualizar Servicio a PAGADO (Cierra el ciclo)
                await prisma.servicios.update({
                    where: { id: payment.servicio_id },
                    data: { estado: 'PAGADO' } // Usamos el nuevo estado del Enum
                });
                // Notificar al profesional
                try {
                    await createNotification(payment.profesional_id, 'fondos_liberados_auto', `Tus fondos ($${professionalAmount}) han sido liberados automáticamente tras 24hs de finalizar el servicio.`);
                }
                catch (e) { }
                processedCount++;
            }
            catch (innerError) {
                console.error(`❌ Error liberando pago ${payment.id}:`, innerError);
            }
        }
        return { processed: processedCount };
    }
    catch (error) {
        console.error('Error fatal en autoReleaseFunds:', error);
        return { processed: 0, error };
    }
};
