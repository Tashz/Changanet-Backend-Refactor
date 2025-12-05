/**
 * Controlador de Servicios Recurrentes (Migrado a TypeScript)
 */

import { Request, Response } from 'express';
// @ts-ignore
import { createRecurringService as schedulerCreate, getUserRecurringServices as schedulerGet, cancelRecurringService as schedulerCancel, generateRecurringServices as schedulerGenerate } from '../services/recurringServiceScheduler.js';
import { prisma } from '../config/prisma.js';

interface AuthRequest extends Request {
    user?: any;
}

export const createRecurringService = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const data = req.body;

    try {
        if (req.user?.rol !== 'cliente') return res.status(403).json({ error: 'Solo clientes' });

        if (!data.profesional_id || !data.frecuencia || !data.fecha_inicio) {
            return res.status(400).json({ error: 'Faltan datos requeridos' });
        }

        const recurringData = {
            cliente_id: userId,
            profesional_id: data.profesional_id,
            descripcion: data.descripcion,
            frecuencia: data.frecuencia,
            hora_inicio: data.hora_inicio || '09:00',
            duracion_horas: Number(data.duracion_horas || 1),
            tarifa_base: Number(data.tarifa_base || 0),
            fecha_inicio: new Date(data.fecha_inicio),
            fecha_fin: data.fecha_fin ? new Date(data.fecha_fin) : null
        };

        const result = await schedulerCreate(recurringData);
        res.status(201).json({ success: true, data: result });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creando servicio recurrente' });
    }
};

export const getUserRecurringServices = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const role = req.user?.rol;

    try {
        const services = await schedulerGet(userId, role);
        res.json({ success: true, data: services });
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo servicios' });
    }
};

export const cancelRecurringService = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { recurringId } = req.params;

    try {
        const recurring = await prisma.servicios_recurrrentes.findUnique({ where: { id: recurringId } });
        if (!recurring) return res.status(404).json({ error: 'No encontrado' });
        if (recurring.cliente_id !== userId && recurring.profesional_id !== userId) return res.status(403).json({ error: 'No autorizado' });

        await schedulerCancel(recurringId);
        res.json({ success: true, message: 'Cancelado' });
    } catch (error) {
        res.status(500).json({ error: 'Error cancelando' });
    }
};

export const generateRecurringServices = async (req: AuthRequest, res: Response) => {
    if (req.user?.rol !== 'admin') return res.status(403).json({ error: 'Solo admin' });

    try {
        const result = await schedulerGenerate();
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ error: 'Error generando' });
    }
};

// Funciones extra para completar la interfaz (getDetails, update) se pueden agregar igual que cancel