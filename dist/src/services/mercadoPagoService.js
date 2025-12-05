/**
 * Servicio de Mercado Pago (Migrado a TypeScript)
 */
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
// Configuración Singleton
let client = null;
const getClient = () => {
    if (!client) {
        const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
        if (!token) {
            console.warn('⚠️ MP Token no configurado. Pagos en modo simulación.');
            return null;
        }
        client = new MercadoPagoConfig({ accessToken: token });
    }
    return client;
};
export const createPreference = async (data) => {
    const mp = getClient();
    if (!mp) {
        return {
            id: `sim_${Date.now()}`,
            init_point: `${process.env.FRONTEND_URL}/payment/success?simulated=true`,
            sandbox_init_point: `${process.env.FRONTEND_URL}/payment/success?simulated=true`,
            simulated: true
        };
    }
    try {
        const preference = new Preference(mp);
        const result = await preference.create({ body: data });
        return {
            id: result.id,
            init_point: result.init_point,
            sandbox_init_point: result.sandbox_init_point
        };
    }
    catch (error) {
        console.error('Error MP Preference:', error);
        throw error;
    }
};
export const getPaymentInfo = async (id) => {
    const mp = getClient();
    if (!mp)
        return { status: 'approved', simulated: true }; // Fallback dev
    try {
        const payment = new Payment(mp);
        return await payment.get({ id });
    }
    catch (error) {
        console.error('Error MP Payment:', error);
        throw error;
    }
};
