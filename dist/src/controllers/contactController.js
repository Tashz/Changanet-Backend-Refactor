/**
 * Controlador de Contacto (Migrado a TypeScript)
 * Maneja el envío de formularios de contacto al soporte.
 */
// @ts-ignore
import { sendContactMessage } from '../services/emailService.js';
/**
 * Enviar mensaje de contacto
 */
export const sendMessage = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        // Validaciones
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Email inválido' });
        }
        if (message.length < 10) {
            return res.status(400).json({ error: 'El mensaje es muy corto (mínimo 10 caracteres)' });
        }
        // Enviar email
        await sendContactMessage({ name, email, subject, message });
        console.log(`📬 Contacto recibido de ${email}`);
        res.status(200).json({
            success: true,
            message: 'Mensaje enviado exitosamente'
        });
    }
    catch (error) {
        console.error('Error contacto:', error);
        res.status(500).json({ error: 'Error interno' });
    }
};
