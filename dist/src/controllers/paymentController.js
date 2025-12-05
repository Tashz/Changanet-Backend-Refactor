/**
 * Controlador de Pagos
 */
import * as paymentService from '../services/paymentService.js';
export const createPreference = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { serviceId, amount } = req.body;
        const result = await paymentService.createPayment(userId, serviceId, Number(amount));
        res.status(201).json(result);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};
export const releaseFunds = async (req, res) => {
    try {
        const { paymentId } = req.body;
        // Aquí deberías validar si el usuario es admin o si el servicio está completado
        // Por simplicidad, llamamos al servicio
        const result = await paymentService.releaseFunds(paymentId);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const webhook = async (req, res) => {
    try {
        const { id, topic } = req.query; // MP suele mandar por query params o body según versión
        const dataId = req.body?.data?.id || id;
        const type = req.body?.type || topic;
        if (dataId && type === 'payment') {
            await paymentService.handleWebhook(String(dataId), 'payment');
        }
        res.sendStatus(200); // Siempre responder 200 a MP
    }
    catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};
