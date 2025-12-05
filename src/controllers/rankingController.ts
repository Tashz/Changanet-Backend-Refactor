/**
 * Controlador de Rankings (Migrado a TypeScript)
 */

import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

// Función auxiliar de cálculo
const calculateScore = async (profId: string) => {
    const profile = await prisma.perfiles_profesionales.findUnique({
        where: { usuario_id: profId },
        include: {
            usuario: {
                include: {
                    servicios_como_profesional: { where: { estado: 'COMPLETADO' } },
                    resenas_escritas: true,
                }
            }
        }
    });

    if (!profile) return 0;

    let score = 0;
    // 1. Promedio (40%)
    score += (profile.calificacion_promedio || 0) * 40;

    // 2. Servicios (20%)
    const services = profile.usuario.servicios_como_profesional.length;
    score += Math.min(services * 2, 20);

    // 3. Verificado (15%)
    if (profile.usuario.esta_verificado) score += 15;

    // 4. Experiencia (10%)
    score += Math.min((profile.anos_experiencia || 0) * 2, 10);

    return parseFloat(score.toFixed(2));
};

export const getProfessionalsRanking = async (req: Request, res: Response) => {
    try {
        const profiles = await prisma.perfiles_profesionales.findMany({
            include: { usuario: { select: { nombre: true, url_foto_perfil: true } } }
        });

        const ranked = await Promise.all(profiles.map(async (p: any) => ({
            id: p.usuario_id,
            nombre: p.usuario.nombre,
            foto: p.usuario.url_foto_perfil,
            especialidad: p.especialidad,
            score: await calculateScore(p.usuario_id)
        })));

        ranked.sort((a: any, b: any) => b.score - a.score);

        res.json({ success: true, data: ranked });
    } catch (error) {
        res.status(500).json({ error: 'Error en rankings' });
    }
};

export const getTopBySpecialty = async (req: Request, res: Response) => {
    const { specialty } = req.params;
    try {
        const profiles = await prisma.perfiles_profesionales.findMany({
            where: {
                especialidad: { contains: specialty, mode: 'insensitive' } // Postgres soporta insensitive!
            },
            include: { usuario: { select: { nombre: true } } }
        });

        const ranked = await Promise.all(profiles.map(async (p: any) => ({
            id: p.usuario_id,
            nombre: p.usuario.nombre,
            score: await calculateScore(p.usuario_id)
        })));

        ranked.sort((a: any, b: any) => b.score - a.score);
        res.json({ success: true, data: ranked.slice(0, 10) });
    } catch (error) {
        res.status(500).json({ error: 'Error' });
    }
};

export const getProfessionalRanking = async (req: Request, res: Response) => {
    const { professionalId } = req.params;
    try {
        const score = await calculateScore(professionalId);
        res.json({ success: true, score });
    } catch (e) {
        res.status(500).json({ error: 'Error' });
    }
};