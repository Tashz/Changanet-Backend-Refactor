import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
// Placeholder para servicio de imagen (ajusta la importación según tu estructura real)
// import { uploadImage, deleteImage } from '../services/storageService.js';

// Simulamos la respuesta de uploadImage para que compile si no tienes el servicio
const uploadImage = async (buffer: Buffer, options: any) => ({ secure_url: 'https://placehold.co/400' });
const deleteImage = async (publicId: string) => true;

export const getMe = async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return res.sendStatus(401);

    try {
        const user = await prisma.usuarios.findUnique({
            where: { id: userId },
            include: {
                perfil_profesional: true // Trae perfil si existe (será null si es cliente)
            }
        });

        if (!user) return res.sendStatus(404);

        res.json({
            user: {
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                telefono: user.telefono,
                rol: user.rol,
                esta_verificado: user.esta_verificado,
                url_foto_perfil: user.url_foto_perfil,
                direccion: user.direccion,
            },
            // Si es profesional, mandamos su perfil técnico
            perfil_profesional: user.perfil_profesional
        });
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo perfil' });
    }
};

export const updateMe = async (req: Request, res: Response) => {
    const user = req.user;
    if (!user) return res.sendStatus(401);

    try {
        if (user.rol === 'profesional') {
            await updateProfessional(req, res);
        } else {
            await updateClient(req, res);
        }
    } catch (error) {
        console.error('Update Error:', error);
        res.status(500).json({ error: 'Error actualizando perfil' });
    }
};

// --- Helpers Privados ---

const updateClient = async (req: Request, res: Response) => {
    const { name, phone, address } = req.body;
    const file = req.file;
    let url_foto_perfil = undefined;

    // Lógica de Imagen
    if (file) {
        const result = await uploadImage(file.buffer, { folder: 'changanet/avatars' });
        url_foto_perfil = result.secure_url;
    }

    const updatedUser = await prisma.usuarios.update({
        where: { id: req.user!.id },
        data: {
            nombre: name,
            telefono: phone,
            direccion: address,
            url_foto_perfil // Solo se actualiza si no es undefined
        }
    });

    res.json({ message: 'Perfil actualizado', user: updatedUser });
};

const updateProfessional = async (req: Request, res: Response) => {
    const {
        name, phone, // Datos básicos
        specialty, experienceYears, coverageZone, hourlyRate, description,
        latitude, longitude, isAvailable, typeOfService
    } = req.body;

    const file = req.file;

    // 1. Actualizar Usuario Base
    if (name || phone || file) {
        let url_foto_perfil = undefined;
        if (file) {
            const result = await uploadImage(file.buffer, { folder: 'changanet/profiles' });
            url_foto_perfil = result.secure_url;
        }
        await prisma.usuarios.update({
            where: { id: req.user!.id },
            data: { nombre: name, telefono: phone, url_foto_perfil }
        });
    }

    // 2. Actualizar/Crear Perfil Profesional (Upsert)
    const profileData = {
        especialidad: specialty,
        anos_experiencia: experienceYears ? Number(experienceYears) : undefined,
        zona_cobertura: coverageZone,
        tarifa_hora: hourlyRate ? parseFloat(hourlyRate) : undefined,
        descripcion: description,
        latitud: latitude ? parseFloat(latitude) : undefined,
        longitud: longitude ? parseFloat(longitude) : undefined,
        esta_disponible: isAvailable === 'true' || isAvailable === true,
        tipo_tarifa: typeOfService // 'hora', 'servicio', etc.
    };

    const updatedProfile = await prisma.perfiles_profesionales.upsert({
        where: { usuario_id: req.user!.id },
        create: {
            usuario_id: req.user!.id,
            ...profileData as any // Casting seguro porque validaremos tipos en DB
        },
        update: profileData
    });

    res.json({ message: 'Perfil profesional actualizado', profile: updatedProfile });
};
