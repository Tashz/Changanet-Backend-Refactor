/**
 * Servicio de Comprobantes PDF (Migrado a TypeScript)
 * Genera archivos PDF para pagos completados.
 */
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { prisma } from '../config/prisma.js';
/**
 * Genera un comprobante de pago en PDF (Buffer)
 */
export const generatePaymentReceipt = async (paymentId) => {
    try {
        const payment = await prisma.pagos.findUnique({
            where: { id: paymentId },
            include: {
                servicio: {
                    include: {
                        cliente: true,
                        profesional: {
                            include: { perfil_profesional: true }
                        }
                    }
                }
            }
        });
        if (!payment)
            throw new Error('Pago no encontrado');
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        // Encabezado
        doc.fontSize(20).font('Helvetica-Bold').text('COMPROBANTE DE PAGO', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).font('Helvetica').text('Changánet', { align: 'center' });
        doc.text('Fecha: ' + new Date().toLocaleDateString('es-AR'), { align: 'center' });
        doc.moveDown(2);
        // Detalles
        doc.fontSize(14).text('DETALLES DEL PAGO');
        doc.fontSize(10).font('Helvetica');
        doc.text(`ID Pago: ${payment.id}`);
        doc.text(`Estado: ${payment.estado.toUpperCase()}`);
        doc.text(`Monto Total: $${payment.monto_total.toFixed(2)}`);
        doc.moveDown();
        // Servicio
        doc.fontSize(14).font('Helvetica-Bold').text('SERVICIO');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Descripción: ${payment.servicio.descripcion}`);
        doc.text(`Profesional: ${payment.servicio.profesional.nombre}`);
        doc.text(`Cliente: ${payment.servicio.cliente.nombre}`);
        doc.end();
        return new Promise((resolve, reject) => {
            doc.on('end', () => {
                const pdfBuffer = Buffer.concat(buffers);
                resolve(pdfBuffer);
            });
            doc.on('error', reject);
        });
    }
    catch (error) {
        console.error('Error PDF:', error);
        throw error;
    }
};
/**
 * Genera y guarda el PDF en disco
 */
export const generateAndSaveReceipt = async (paymentId) => {
    try {
        const pdfBuffer = await generatePaymentReceipt(paymentId);
        // Crear directorio si no existe
        const receiptsDir = path.join(process.cwd(), 'receipts'); // Usa process.cwd() para seguridad
        if (!fs.existsSync(receiptsDir)) {
            fs.mkdirSync(receiptsDir, { recursive: true });
        }
        const fileName = `receipt_${paymentId}_${Date.now()}.pdf`;
        const filePath = path.join(receiptsDir, fileName);
        fs.writeFileSync(filePath, pdfBuffer);
        // Actualizar URL en DB (Ruta relativa para la API)
        const receiptUrl = `/api/payments/receipts/${fileName}`;
        await prisma.pagos.update({
            where: { id: paymentId },
            data: { url_comprobante: receiptUrl }
        });
        console.log(`✅ Comprobante guardado: ${fileName}`);
        return receiptUrl;
    }
    catch (error) {
        console.error('Error guardando comprobante:', error);
        throw error;
    }
};
/**
 * Lee el archivo del disco para descarga
 */
export const getReceiptFile = async (fileName) => {
    const filePath = path.join(process.cwd(), 'receipts', fileName);
    if (!fs.existsSync(filePath))
        throw new Error('Archivo no encontrado');
    return fs.readFileSync(filePath);
};
