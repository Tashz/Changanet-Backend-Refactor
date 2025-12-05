/**
 * Controlador Newsletter (Migrado a TypeScript)
 */
// @ts-ignore
import { sendNewsletterWelcomeEmail } from '../services/emailService.js';
export const subscribe = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email)
            return res.status(400).json({ error: 'Email requerido' });
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email))
            return res.status(400).json({ error: 'Email inválido' });
        const tempDomains = ['10minutemail.com', 'guerrillamail.com', 'mailinator.com'];
        const domain = email.split('@')[1]?.toLowerCase();
        if (tempDomains.includes(domain))
            return res.status(400).json({ error: 'No se permiten emails temporales' });
        try {
            await sendNewsletterWelcomeEmail(email);
        }
        catch (e) {
            console.warn("Error enviando email newsletter:", e);
        }
        console.log(`📬 Nueva suscripción: ${email}`);
        res.status(200).json({ success: true, message: 'Suscripción exitosa' });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno' });
    }
};
