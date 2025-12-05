import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { Prisma } from '@prisma/client';

// --- Utils ---

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// --- Controllers ---

export const getProfessionals = async (req: Request, res: Response) => {
    try {
        const {
            q, lat, lng, radius = 10, specialty, minPrice, maxPrice,
            sortBy = 'rating', page = 1, limit = 10
        } = req.query;

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Math.min(100, Number(limit)));

        const userLat = lat ? parseFloat(String(lat)) : null;
        const userLng = lng ? parseFloat(String(lng)) : null;
        const radiusKm = parseFloat(String(radius));
        const isGpsMode = userLat !== null && userLng !== null;

        // 1. Construcción dinámica del filtro WHERE
        const where: any = {
            rol: 'profesional',
            perfil_profesional: {
                esta_disponible: true
            }
        };

        if (specialty) {
            where.perfil_profesional = {
                ...where.perfil_profesional,
                especialidad: { contains: String(specialty), mode: 'insensitive' }
            };
        }

        if (minPrice || maxPrice) {
            const priceFilter: any = {};
            if (minPrice) priceFilter.gte = Number(minPrice);
            if (maxPrice) priceFilter.lte = Number(maxPrice);

            where.perfil_profesional = {
                ...where.perfil_profesional,
                tarifa_hora: priceFilter
            };
        }

        if (q) {
            const term = String(q);
            where.OR = [
                { nombre: { contains: term, mode: 'insensitive' } },
                { perfil_profesional: { especialidad: { contains: term, mode: 'insensitive' } } },
                { perfil_profesional: { zona_cobertura: { contains: term, mode: 'insensitive' } } }
            ];
        }

        // 2. Ordenamiento
        let orderBy: any = {};
        if (sortBy === 'newest') orderBy = { creado_en: 'desc' };
        else if (sortBy === 'price_asc') orderBy = { perfil_profesional: { tarifa_hora: 'asc' } };
        else if (sortBy === 'price_desc') orderBy = { perfil_profesional: { tarifa_hora: 'desc' } };
        else orderBy = { perfil_profesional: { calificacion_promedio: 'desc' } };

        // 3. Consulta a Base de Datos
        let professionals = await prisma.usuarios.findMany({
            where,
            include: { perfil_profesional: true },
            orderBy,
            take: isGpsMode ? undefined : limitNum,
            skip: isGpsMode ? undefined : (pageNum - 1) * limitNum
        });

        let total = 0;

        // 4. Filtrado Geoespacial (En memoria)
        if (isGpsMode && userLat && userLng) {
            const professionalsWithDist = professionals.map((prof: any) => {
                const pLat = prof.perfil_profesional?.latitud;
                const pLng = prof.perfil_profesional?.longitud;
                let dist = 99999;

                if (pLat && pLng) {
                    dist = calculateDistance(userLat, userLng, pLat, pLng);
                }
                return { ...prof, distance: dist };
            }).filter((p: any) => p.distance <= radiusKm);

            if (sortBy === 'distance') {
                professionalsWithDist.sort((a: any, b: any) => a.distance - b.distance);
            }

            total = professionalsWithDist.length;

            const startIndex = (pageNum - 1) * limitNum;
            professionals = professionalsWithDist.slice(startIndex, startIndex + limitNum);
        } else {
            total = await prisma.usuarios.count({ where });
        }

        // 5. Transformación
        const data = professionals.map((prof: any) => ({
            id: prof.id,
            nombre: prof.nombre,
            url_foto_perfil: prof.url_foto_perfil,
            esta_verificado: prof.esta_verificado,
            especialidad: prof.perfil_profesional?.especialidad,
            zona_cobertura: prof.perfil_profesional?.zona_cobertura,
            tarifa_hora: prof.perfil_profesional?.tarifa_hora,
            calificacion_promedio: prof.perfil_profesional?.calificacion_promedio || 0,
            distanceKm: prof.distance ? Number(prof.distance.toFixed(1)) : null,
            descripcion: prof.perfil_profesional?.descripcion
        }));

        res.json({
            data,
            pagination: { total, page: pageNum, totalPages: Math.ceil(total / limitNum) }
        });

    } catch (error: any) {
        console.error('❌ Error buscando profesionales:', error);
        res.status(500).json({ error: 'Error interno en búsqueda' });
    }
};

export const getProfessionalById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const professional = await prisma.usuarios.findUnique({
            where: { id, rol: 'profesional' },
            include: { perfil_profesional: true }
        });

        if (!professional) return res.status(404).json({ error: 'Profesional no encontrado' });

        const response = {
            id: professional.id,
            nombre: professional.nombre,
            email: professional.email,
            telefono: professional.telefono,
            url_foto_perfil: professional.url_foto_perfil,
            esta_verificado: professional.esta_verificado,
            creado_en: professional.creado_en,
            ...professional.perfil_profesional
        };

        res.json(response);
    } catch (e) {
        res.status(500).json({ error: 'Error interno obteniendo detalle' });
    }
};
